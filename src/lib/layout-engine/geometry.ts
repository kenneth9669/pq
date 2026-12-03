import {
  CORNER_RADIUS_LIMITS,
  SPACING_LIMITS,
  getLayoutDefinition,
} from "@/lib/layout-engine/definitions";
import {
  CUSTOM_CANVAS_LIMITS,
  FREEFORM_SLOT_LIMITS,
  type CanvasAspectPreset,
  type ComputedCompositionGeometry,
  type ComputedSlotRect,
  type CropRect,
  type CustomCanvasSize,
  type FreeformSlotSpec,
  type LayoutCustomization,
} from "@/types/layout";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function sanitizeCustomCanvasSize(
  width: number,
  height: number,
  aspectPreset: CanvasAspectPreset = "custom"
): CustomCanvasSize {
  const safeW = Math.round(
    clamp(
      Number.isFinite(width) ? width : CUSTOM_CANVAS_LIMITS.defaultWidth,
      CUSTOM_CANVAS_LIMITS.min,
      CUSTOM_CANVAS_LIMITS.max
    )
  );
  const safeH = Math.round(
    clamp(
      Number.isFinite(height) ? height : CUSTOM_CANVAS_LIMITS.defaultHeight,
      CUSTOM_CANVAS_LIMITS.min,
      CUSTOM_CANVAS_LIMITS.max
    )
  );
  return {
    width: safeW,
    height: safeH,
    aspectPreset,
  };
}

export function computeCanvasDimensionsForAspect(
  aspectPreset: CanvasAspectPreset,
  baseWidth: number,
  baseHeight: number
): CustomCanvasSize {
  if (aspectPreset === "original") {
    return sanitizeCustomCanvasSize(baseWidth, baseHeight, "original");
  }
  if (aspectPreset === "1:1") {
    return { width: 1440, height: 1440, aspectPreset: "1:1" };
  }
  if (aspectPreset === "4:5") {
    return { width: 1280, height: 1600, aspectPreset: "4:5" };
  }
  if (aspectPreset === "9:16") {
    return { width: 1080, height: 1920, aspectPreset: "9:16" };
  }
  if (aspectPreset === "16:9") {
    return { width: 1920, height: 1080, aspectPreset: "16:9" };
  }
  return sanitizeCustomCanvasSize(baseWidth, baseHeight, "custom");
}

export function sanitizeFreeformSlot(slot: FreeformSlotSpec): FreeformSlotSpec {
  const width = Number(
    clamp(
      slot.width,
      FREEFORM_SLOT_LIMITS.minSize,
      FREEFORM_SLOT_LIMITS.maxSize
    ).toFixed(4)
  );
  const height = Number(
    clamp(
      slot.height,
      FREEFORM_SLOT_LIMITS.minSize,
      FREEFORM_SLOT_LIMITS.maxSize
    ).toFixed(4)
  );
  const x = Number(
    clamp(
      slot.x,
      FREEFORM_SLOT_LIMITS.minPos,
      FREEFORM_SLOT_LIMITS.maxPos
    ).toFixed(4)
  );
  const y = Number(
    clamp(
      slot.y,
      FREEFORM_SLOT_LIMITS.minPos,
      FREEFORM_SLOT_LIMITS.maxPos
    ).toFixed(4)
  );
  let rotation = ((slot.rotation + 180) % 360 + 360) % 360 - 180;
  if (Object.is(rotation, -0)) rotation = 0;
  rotation = clamp(Math.round(rotation * 10) / 10, -180, 180);

  return {
    ...slot,
    x,
    y,
    width,
    height,
    rotation,
  };
}

/**
 * Computes exact canvas dimensions and per-slot coordinates for both
 * predefined grid layouts and freeform Playground compositions.
 */
export function computeCompositionGeometry(
  config: LayoutCustomization,
  freeformSlots?: readonly FreeformSlotSpec[]
): ComputedCompositionGeometry {
  const definition = getLayoutDefinition(config.layoutId);
  const spec = definition.orientations[config.orientation];

  const useCustomSize =
    config.mode === "playground" ||
    (config.customCanvas &&
      config.customCanvas.aspectPreset !== "original");

  const canvasWidth =
    useCustomSize && config.customCanvas
      ? clamp(
          config.customCanvas.width,
          CUSTOM_CANVAS_LIMITS.min,
          CUSTOM_CANVAS_LIMITS.max
        )
      : spec.canvasWidth;

  const canvasHeight =
    useCustomSize && config.customCanvas
      ? clamp(
          config.customCanvas.height,
          CUSTOM_CANVAS_LIMITS.min,
          CUSTOM_CANVAS_LIMITS.max
        )
      : spec.canvasHeight;

  const requestedRadius = clamp(
    config.cornerRadius,
    CORNER_RADIUS_LIMITS.min,
    CORNER_RADIUS_LIMITS.max
  );

  // Freeform Playground Mode
  if (config.mode === "playground" && freeformSlots) {
    const slots: ComputedSlotRect[] = freeformSlots.map((raw, index) => {
      const f = sanitizeFreeformSlot(raw);
      const slotW = f.width * canvasWidth;
      const slotH = f.height * canvasHeight;
      const clampedR = Math.min(requestedRadius, slotW / 2, slotH / 2);

      return {
        index,
        id: f.id,
        x: f.x * canvasWidth - slotW / 2,
        y: f.y * canvasHeight - slotH / 2,
        width: slotW,
        height: slotH,
        cornerRadius: clampedR,
        rotationRad: (f.rotation * Math.PI) / 180,
        frameStyle: f.frameStyle,
        shadowEnabled: f.shadowEnabled,
      };
    });

    const footerHeight = Math.round(Math.max(88, canvasHeight * 0.075));
    return {
      canvasWidth,
      canvasHeight,
      paddingLeft: 48,
      paddingRight: 48,
      paddingTop: 48,
      paddingBottom: footerHeight,
      spacing: config.spacing,
      slots,
      footerY: canvasHeight - footerHeight,
      footerHeight,
    };
  }

  // Preset Grid Mode
  const spacing = clamp(
    config.spacing,
    SPACING_LIMITS.min,
    SPACING_LIMITS.max
  );

  const retroEdgeExtra = config.decoration === "retro" ? 26 : 0;
  const polaroidBottomExtra =
    config.decoration === "polaroid"
      ? config.orientation === "vertical"
        ? 112
        : 76
      : 0;

  const paddingX =
    spec.basePaddingX +
    (config.orientation === "vertical" ? retroEdgeExtra : 0);
  const paddingTop =
    spec.basePaddingTop +
    (config.orientation === "horizontal" ? retroEdgeExtra : 0);
  const paddingBottom =
    spec.basePaddingBottom +
    polaroidBottomExtra +
    (config.orientation === "horizontal" ? retroEdgeExtra : 0);

  const totalGapX = spacing * Math.max(0, spec.columns - 1);
  const totalGapY = spacing * Math.max(0, spec.rows - 1);

  const usableWidth = Math.max(120, canvasWidth - paddingX * 2 - totalGapX);
  const usableHeight = Math.max(
    120,
    canvasHeight - paddingTop - paddingBottom - totalGapY
  );

  const slotWidth = usableWidth / spec.columns;
  const slotHeight = usableHeight / spec.rows;
  const clampedCornerRadius = Math.min(
    requestedRadius,
    slotWidth / 2,
    slotHeight / 2
  );

  const slots: ComputedSlotRect[] = [];
  for (let index = 0; index < definition.slotCount; index += 1) {
    const row = Math.floor(index / spec.columns);
    const col = index % spec.columns;

    const x = paddingX + col * (slotWidth + spacing);
    const y = paddingTop + row * (slotHeight + spacing);

    slots.push({
      index,
      x,
      y,
      width: slotWidth,
      height: slotHeight,
      cornerRadius: clampedCornerRadius,
      rotationRad: 0,
      frameStyle:
        config.decoration === "polaroid" ? "polaroid" : "standard",
    });
  }

  return {
    canvasWidth,
    canvasHeight,
    paddingLeft: paddingX,
    paddingRight: paddingX,
    paddingTop,
    paddingBottom,
    spacing,
    slots,
    footerY: canvasHeight - paddingBottom,
    footerHeight: paddingBottom,
  };
}

/**
 * Hit-tests `(pointX, pointY)` in canvas pixel space against freeform slots
 * in top-to-bottom order, accounting for per-slot rotation.
 */
export function hitTestFreeformSlots(
  pointX: number,
  pointY: number,
  computedSlots: readonly ComputedSlotRect[]
): ComputedSlotRect | null {
  for (let i = computedSlots.length - 1; i >= 0; i -= 1) {
    const slot = computedSlots[i];
    const cx = slot.x + slot.width / 2;
    const cy = slot.y + slot.height / 2;
    const rot = slot.rotationRad ?? 0;

    const dx = pointX - cx;
    const dy = pointY - cy;
    const cos = Math.cos(-rot);
    const sin = Math.sin(-rot);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    if (
      Math.abs(localX) <= slot.width / 2 + 6 &&
      Math.abs(localY) <= slot.height / 2 + 6
    ) {
      return slot;
    }
  }
  return null;
}

/**
 * Computes center-weighted cover crop coordinates (`object-fit: cover`) so
 * photos fill their target frame cleanly without stretching or distortion.
 */
export function computeCoverCrop(
  srcWidth: number,
  srcHeight: number,
  destWidth: number,
  destHeight: number
): CropRect {
  if (srcWidth <= 0 || srcHeight <= 0 || destWidth <= 0 || destHeight <= 0) {
    return {
      sx: 0,
      sy: 0,
      sWidth: Math.max(1, srcWidth),
      sHeight: Math.max(1, srcHeight),
    };
  }

  const srcAspect = srcWidth / srcHeight;
  const destAspect = destWidth / destHeight;

  if (Math.abs(srcAspect - destAspect) < 0.0001) {
    return {
      sx: 0,
      sy: 0,
      sWidth: srcWidth,
      sHeight: srcHeight,
    };
  }

  if (srcAspect > destAspect) {
    const sHeight = srcHeight;
    const sWidth = srcHeight * destAspect;
    const sx = (srcWidth - sWidth) / 2;
    return { sx, sy: 0, sWidth, sHeight };
  }

  const sWidth = srcWidth;
  const sHeight = srcWidth / destAspect;
  const sy = (srcHeight - sHeight) / 2;
  return { sx: 0, sy, sWidth, sHeight };
}
