import { traceRoundedRect } from "@/lib/layout-engine/decorations";
import { resolveCanvasFontFamily } from "@/lib/text/presets";
import {
  TEXT_CURVE_LIMITS,
  TEXT_LETTER_SPACING_LIMITS,
  TEXT_LINE_HEIGHT_LIMITS,
  TEXT_OPACITY_LIMITS,
  TEXT_ROTATION_LIMITS,
  TEXT_SCALE_LIMITS,
  TEXT_SIZE_LIMITS,
  type ComputedTextLayerBox,
  type PlacedTextLayer,
  type TextLayerStyle,
} from "@/types/text";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeTextRotationDegrees(deg: number): number {
  let normalized = ((deg + 180) % 360 + 360) % 360 - 180;
  if (Object.is(normalized, -0)) {
    normalized = 0;
  }
  return clamp(
    Math.round(normalized * 10) / 10,
    TEXT_ROTATION_LIMITS.min,
    TEXT_ROTATION_LIMITS.max
  );
}

export function sanitizeTextStyle(style: TextLayerStyle): TextLayerStyle {
  return {
    ...style,
    fontSize: Math.round(
      clamp(style.fontSize, TEXT_SIZE_LIMITS.min, TEXT_SIZE_LIMITS.max)
    ),
    letterSpacing: Math.round(
      clamp(
        style.letterSpacing,
        TEXT_LETTER_SPACING_LIMITS.min,
        TEXT_LETTER_SPACING_LIMITS.max
      )
    ),
    lineHeight: Number(
      clamp(
        style.lineHeight,
        TEXT_LINE_HEIGHT_LIMITS.min,
        TEXT_LINE_HEIGHT_LIMITS.max
      ).toFixed(2)
    ),
    opacity: Number(
      clamp(
        style.opacity,
        TEXT_OPACITY_LIMITS.min,
        TEXT_OPACITY_LIMITS.max
      ).toFixed(2)
    ),
    strokeWidth: Math.round(clamp(style.strokeWidth, 1, 24)),
    shadowBlur: Math.round(clamp(style.shadowBlur, 0, 40)),
    backgroundPadding: Math.round(clamp(style.backgroundPadding, 4, 48)),
    backgroundRadius: Math.round(clamp(style.backgroundRadius, 0, 999)),
    curveAmount: Math.round(
      clamp(style.curveAmount, TEXT_CURVE_LIMITS.min, TEXT_CURVE_LIMITS.max)
    ),
  };
}

export function sanitizePlacedTextLayer(layer: PlacedTextLayer): PlacedTextLayer {
  return {
    ...layer,
    x: Number(clamp(layer.x, -0.1, 1.1).toFixed(4)),
    y: Number(clamp(layer.y, -0.1, 1.1).toFixed(4)),
    scale: Number(
      clamp(
        layer.scale,
        TEXT_SCALE_LIMITS.min,
        TEXT_SCALE_LIMITS.max
      ).toFixed(3)
    ),
    rotation: normalizeTextRotationDegrees(layer.rotation),
    style: sanitizeTextStyle(layer.style),
  };
}

export function buildCanvasFontString(
  style: TextLayerStyle,
  pixelFontSize: number
): string {
  const family = resolveCanvasFontFamily(style.fontFamily);
  const italicPrefix = style.italic ? "italic " : "";
  return `${italicPrefix}${style.fontWeight} ${Math.max(8, Math.round(pixelFontSize))}px ${family}`;
}

function getProcessedLines(layer: PlacedTextLayer): string[] {
  const raw = layer.text.length > 0 ? layer.text : " ";
  const transformed = layer.style.uppercase ? raw.toUpperCase() : raw;
  return transformed.split(/\r?\n/);
}

/**
 * Measures line width in pixels using Canvas `measureText` with fallback
 * estimation for headless/SSR contexts.
 */
function measureLineWidth(
  ctx: CanvasRenderingContext2D | null,
  line: string,
  pixelFontSize: number,
  letterSpacingPx: number
): number {
  if (line.length === 0) {
    return pixelFontSize * 0.4;
  }
  const chars = Array.from(line);
  if (!ctx) {
    return (
      chars.length * pixelFontSize * 0.58 +
      Math.max(0, chars.length - 1) * letterSpacingPx
    );
  }
  if (Math.abs(letterSpacingPx) < 0.05) {
    return ctx.measureText(line).width;
  }
  let total = 0;
  for (let i = 0; i < chars.length; i += 1) {
    total += ctx.measureText(chars[i]).width;
    if (i < chars.length - 1) {
      total += letterSpacingPx;
    }
  }
  return Math.max(pixelFontSize * 0.3, total);
}

/**
 * Computes pixel center, bounding box dimensions, and rotation in radians for
 * a `PlacedTextLayer` on any target surface (`[surfaceX, surfaceY, surfaceWidth, surfaceHeight]`).
 */
export function computeTextLayerBox(
  layer: PlacedTextLayer,
  surfaceX: number,
  surfaceY: number,
  surfaceWidth: number,
  surfaceHeight: number,
  ctx: CanvasRenderingContext2D | null = null
): ComputedTextLayerBox {
  const refUnit = Math.max(1, Math.min(surfaceWidth, surfaceHeight));
  const unitScale = (refUnit / 1000) * layer.scale;
  const pixelFontSize = Math.max(10, layer.style.fontSize * unitScale);
  const letterSpacingPx = layer.style.letterSpacing * unitScale;
  const lineHeightPx = pixelFontSize * layer.style.lineHeight;
  const lines = getProcessedLines(layer);

  if (ctx) {
    ctx.save();
    ctx.font = buildCanvasFontString(layer.style, pixelFontSize);
  }

  let maxLineWidth = 0;
  for (const line of lines) {
    const w = measureLineWidth(ctx, line, pixelFontSize, letterSpacingPx);
    if (w > maxLineWidth) {
      maxLineWidth = w;
    }
  }

  if (ctx) {
    ctx.restore();
  }

  const textBlockWidth = Math.max(pixelFontSize * 1.2, maxLineWidth);
  let textBlockHeight =
    lines.length > 1
      ? (lines.length - 1) * lineHeightPx + pixelFontSize
      : pixelFontSize;

  // Curved text bows upward/downward, adding vertical arc clearance to the bounding box
  if (layer.style.curveMode !== "none") {
    const curveFactor = clamp(layer.style.curveAmount, 10, 100) / 100;
    const arcLift = Math.min(textBlockWidth * 0.45, pixelFontSize * 1.8 * curveFactor);
    textBlockHeight += arcLift;
  }

  const pad = layer.style.backgroundEnabled
    ? layer.style.backgroundPadding * unitScale
    : pixelFontSize * 0.18;

  const strokePad = layer.style.strokeEnabled
    ? layer.style.strokeWidth * unitScale
    : 0;

  return {
    cx: surfaceX + layer.x * surfaceWidth,
    cy: surfaceY + layer.y * surfaceHeight,
    width: textBlockWidth + pad * 2 + strokePad,
    height: textBlockHeight + pad * 2 + strokePad,
    rotationRad: (layer.rotation * Math.PI) / 180,
  };
}

/**
 * Hit-tests `(pointX, pointY)` in surface pixel space against a bottom-to-top
 * list of text layers, returning the topmost hit layer or `null`.
 */
export function hitTestTextLayers(
  pointX: number,
  pointY: number,
  layers: readonly PlacedTextLayer[],
  surfaceWidth: number,
  surfaceHeight: number,
  ctx: CanvasRenderingContext2D | null = null
): PlacedTextLayer | null {
  for (let i = layers.length - 1; i >= 0; i -= 1) {
    const candidate = layers[i];
    const box = computeTextLayerBox(
      candidate,
      0,
      0,
      surfaceWidth,
      surfaceHeight,
      ctx
    );

    const dx = pointX - box.cx;
    const dy = pointY - box.cy;
    const cos = Math.cos(-box.rotationRad);
    const sin = Math.sin(-box.rotationRad);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    const touchPad = 8;
    if (
      Math.abs(localX) <= box.width / 2 + touchPad &&
      Math.abs(localY) <= box.height / 2 + touchPad
    ) {
      return candidate;
    }
  }
  return null;
}

function drawStraightLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  anchorX: number,
  centerY: number,
  align: TextLayerStyle["align"],
  letterSpacingPx: number,
  strokeEnabled: boolean
): void {
  if (Math.abs(letterSpacingPx) < 0.05) {
    ctx.textAlign = align;
    if (strokeEnabled) {
      ctx.strokeText(line, anchorX, centerY);
    }
    ctx.fillText(line, anchorX, centerY);
    return;
  }

  const chars = Array.from(line);
  const charWidths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    charWidths.reduce((sum, w) => sum + w, 0) +
    Math.max(0, chars.length - 1) * letterSpacingPx;

  let startX = anchorX;
  if (align === "center") {
    startX = anchorX - totalWidth / 2;
  } else if (align === "right") {
    startX = anchorX - totalWidth;
  }

  ctx.textAlign = "left";
  let cursorX = startX;
  for (let i = 0; i < chars.length; i += 1) {
    if (strokeEnabled) {
      ctx.strokeText(chars[i], cursorX, centerY);
    }
    ctx.fillText(chars[i], cursorX, centerY);
    cursorX += charWidths[i] + letterSpacingPx;
  }
}

function drawCurvedTextBlock(
  ctx: CanvasRenderingContext2D,
  lines: readonly string[],
  pixelFontSize: number,
  letterSpacingPx: number,
  lineHeightPx: number,
  style: TextLayerStyle
): void {
  const joinedText = lines.join(" ");
  const chars = Array.from(joinedText);
  if (chars.length === 0) return;

  const charWidths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    charWidths.reduce((sum, w) => sum + w, 0) +
    Math.max(0, chars.length - 1) * letterSpacingPx;

  const curveFactor = clamp(style.curveAmount, 10, 100) / 100;
  // Total sweep angle from ~24 deg up to ~170 deg
  const targetArcRadians =
    ((24 + curveFactor * 140) * Math.PI) / 180;
  const radius = Math.max(
    pixelFontSize * 1.4,
    totalWidth / Math.max(0.25, targetArcRadians)
  );

  const isArchUp = style.curveMode === "arch-up";
  const circleCenterY = isArchUp ? radius * 0.85 : -radius * 0.85;
  const arcSpan = totalWidth / radius;
  const startAngle = isArchUp
    ? -Math.PI / 2 - arcSpan / 2
    : Math.PI / 2 + arcSpan / 2;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  let traveled = 0;
  for (let i = 0; i < chars.length; i += 1) {
    const halfChar = charWidths[i] / 2;
    const centerArc = traveled + halfChar;
    const theta = isArchUp
      ? startAngle + centerArc / radius
      : startAngle - centerArc / radius;

    const charX = Math.cos(theta) * radius;
    const charY = circleCenterY + Math.sin(theta) * radius;
    const charRotation = isArchUp ? theta + Math.PI / 2 : theta - Math.PI / 2;

    ctx.save();
    ctx.translate(charX, charY);
    ctx.rotate(charRotation);
    if (style.strokeEnabled && style.strokeWidth > 0) {
      ctx.strokeText(chars[i], 0, 0);
    }
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();

    traveled += charWidths[i] + letterSpacingPx;
  }

  // Silence unused parameter lint while keeping signature parallel with straight block
  void lineHeightPx;
}

/**
 * Renders all `PlacedTextLayer`s onto a 2D Canvas context in exact bottom-to-top
 * stacking order on `[surfaceX, surfaceY, surfaceWidth, surfaceHeight]`.
 */
export function drawTextLayersToContext(
  ctx: CanvasRenderingContext2D,
  layers: readonly PlacedTextLayer[],
  surfaceX: number,
  surfaceY: number,
  surfaceWidth: number,
  surfaceHeight: number
): void {
  if (!layers || layers.length === 0) {
    return;
  }

  const refUnit = Math.max(1, Math.min(surfaceWidth, surfaceHeight));

  for (const layer of layers) {
    const sanitized = sanitizePlacedTextLayer(layer);
    const { style } = sanitized;
    const unitScale = (refUnit / 1000) * sanitized.scale;
    const pixelFontSize = Math.max(10, style.fontSize * unitScale);
    const letterSpacingPx = style.letterSpacing * unitScale;
    const lineHeightPx = pixelFontSize * style.lineHeight;
    const lines = getProcessedLines(sanitized);

    const box = computeTextLayerBox(
      sanitized,
      surfaceX,
      surfaceY,
      surfaceWidth,
      surfaceHeight,
      ctx
    );

    ctx.save();
    ctx.globalAlpha = style.opacity;
    ctx.translate(box.cx, box.cy);
    if (box.rotationRad !== 0) {
      ctx.rotate(box.rotationRad);
    }

    // 1. Optional background pill / badge
    if (style.backgroundEnabled) {
      ctx.save();
      if (style.shadowEnabled && style.shadowBlur > 0) {
        ctx.shadowColor = style.shadowColor;
        ctx.shadowBlur = style.shadowBlur * unitScale;
        ctx.shadowOffsetY = 4 * unitScale;
      }
      ctx.fillStyle = style.backgroundColor;
      const radiusPx = style.backgroundRadius * unitScale;
      traceRoundedRect(
        ctx,
        -box.width / 2,
        -box.height / 2,
        box.width,
        box.height,
        radiusPx
      );
      ctx.fill();
      ctx.restore();
    }

    // 2. Typography setup
    ctx.font = buildCanvasFontString(style, pixelFontSize);
    ctx.textBaseline = "middle";
    ctx.fillStyle = style.color;

    if (style.strokeEnabled && style.strokeWidth > 0) {
      ctx.strokeStyle = style.strokeColor;
      ctx.lineWidth = Math.max(1, style.strokeWidth * unitScale);
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
    }

    if (!style.backgroundEnabled && style.shadowEnabled && style.shadowBlur > 0) {
      ctx.shadowColor = style.shadowColor;
      ctx.shadowBlur = style.shadowBlur * unitScale;
      ctx.shadowOffsetY = 3 * unitScale;
    }

    // 3. Curved or straight multiline draw
    if (style.curveMode !== "none") {
      drawCurvedTextBlock(
        ctx,
        lines,
        pixelFontSize,
        letterSpacingPx,
        lineHeightPx,
        style
      );
    } else {
      const innerPad = style.backgroundEnabled
        ? style.backgroundPadding * unitScale
        : pixelFontSize * 0.18;
      const innerHalfW = Math.max(0, box.width / 2 - innerPad);
      const anchorX =
        style.align === "left"
          ? -innerHalfW
          : style.align === "right"
            ? innerHalfW
            : 0;

      const totalLinesHeight = (lines.length - 1) * lineHeightPx;
      const firstLineY = -totalLinesHeight / 2;

      for (let i = 0; i < lines.length; i += 1) {
        const lineY = firstLineY + i * lineHeightPx;
        drawStraightLine(
          ctx,
          lines[i],
          anchorX,
          lineY,
          style.align,
          letterSpacingPx,
          style.strokeEnabled && style.strokeWidth > 0
        );
      }
    }

    ctx.restore();
  }
}
