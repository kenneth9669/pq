import {
  EFFECT_INTENSITY_LIMITS,
  type CameraEffectCategoryId,
  type CameraEffectDefinition,
  type CameraEffectId,
} from "@/types/effects";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export const CAMERA_EFFECT_CATEGORY_TABS: readonly {
  id: CameraEffectCategoryId;
  label: string;
}[] = [
  { id: "lens", label: "Lens & Warp" },
  { id: "retro", label: "Retro Video" },
  { id: "creative", label: "Creative FX" },
] as const;

export const CAMERA_EFFECT_DEFINITIONS: readonly CameraEffectDefinition[] = [
  {
    id: "none",
    name: "No Effect",
    category: "none",
    description: "Clean lens with no distortion or overlay",
    supportsIntensity: false,
    defaultIntensity: 65,
  },
  // Lens & Geometry
  {
    id: "fisheye",
    name: "Fisheye",
    category: "lens",
    description: "Wide-angle spherical barrel distortion",
    supportsIntensity: true,
    defaultIntensity: 70,
  },
  {
    id: "bulge",
    name: "Bulge",
    category: "lens",
    description: "Playful center magnification bubble",
    supportsIntensity: true,
    defaultIntensity: 65,
  },
  {
    id: "pinch",
    name: "Pinch",
    category: "lens",
    description: "Funhouse inward center squeeze",
    supportsIntensity: true,
    defaultIntensity: 65,
  },
  {
    id: "stretch",
    name: "Wide Stretch",
    category: "lens",
    description: "Horizontal funhouse stretch warp",
    supportsIntensity: true,
    defaultIntensity: 60,
  },
  {
    id: "mirror-quad",
    name: "Quad Mirror",
    category: "lens",
    description: "4-way symmetrical kaleidoscope reflection",
    supportsIntensity: false,
    defaultIntensity: 100,
  },
  {
    id: "flip-vertical",
    name: "Upside Down",
    category: "lens",
    description: "Vertical mirror flip",
    supportsIntensity: false,
    defaultIntensity: 100,
  },
  {
    id: "wave",
    name: "Dream Wave",
    category: "lens",
    description: "Gentle liquid sine-wave ripple",
    supportsIntensity: true,
    defaultIntensity: 55,
  },
  // Retro Video
  {
    id: "vhs",
    name: "VHS Tape",
    category: "retro",
    description: "Scanlines, tracking bar & analog chroma bleed",
    supportsIntensity: true,
    defaultIntensity: 70,
  },
  {
    id: "scanlines",
    name: "CRT Scanlines",
    category: "retro",
    description: "Crisp vintage monitor horizontal lines",
    supportsIntensity: true,
    defaultIntensity: 60,
  },
  {
    id: "rgb-split",
    name: "RGB Split",
    category: "retro",
    description: "Chromatic aberration red/cyan channel offset",
    supportsIntensity: true,
    defaultIntensity: 65,
  },
  {
    id: "glitch",
    name: "Digital Glitch",
    category: "retro",
    description: "Sliced horizontal displacement & color tear",
    supportsIntensity: true,
    defaultIntensity: 65,
  },
  {
    id: "pixelate",
    name: "Pixel Art",
    category: "retro",
    description: "Chunky 8-bit mosaic pixelation",
    supportsIntensity: true,
    defaultIntensity: 55,
  },
  // Creative & Experimental
  {
    id: "posterize",
    name: "Posterize",
    category: "creative",
    description: "Graphic pop-art quantized color bands",
    supportsIntensity: true,
    defaultIntensity: 60,
  },
  {
    id: "duotone",
    name: "Rose Duotone",
    category: "creative",
    description: "Two-tone plum & blush pink print mapping",
    supportsIntensity: true,
    defaultIntensity: 85,
  },
  {
    id: "thermal",
    name: "Thermal",
    category: "creative",
    description: "Infrared heat-map color spectrum",
    supportsIntensity: true,
    defaultIntensity: 90,
  },
  {
    id: "threshold",
    name: "Xerox Ink",
    category: "creative",
    description: "High-contrast zine photocopy threshold",
    supportsIntensity: true,
    defaultIntensity: 55,
  },
  {
    id: "motion-trails",
    name: "Motion Trails",
    category: "creative",
    description: "Dreamy live-camera echo trails",
    supportsIntensity: true,
    defaultIntensity: 65,
    liveTemporalOnly: true,
  },
] as const;

const EFFECT_BY_ID = new Map<CameraEffectId, CameraEffectDefinition>(
  CAMERA_EFFECT_DEFINITIONS.map((e) => [e.id, e])
);

export function getCameraEffectDefinition(
  effectId: CameraEffectId
): CameraEffectDefinition {
  return EFFECT_BY_ID.get(effectId) ?? CAMERA_EFFECT_DEFINITIONS[0];
}

export function sanitizeEffectIntensity(intensity?: number): number {
  if (intensity === undefined || !Number.isFinite(intensity)) {
    return EFFECT_INTENSITY_LIMITS.default;
  }
  return Math.round(
    clamp(intensity, EFFECT_INTENSITY_LIMITS.min, EFFECT_INTENSITY_LIMITS.max)
  );
}

// Reusable scratch canvas for pixel/lens processing (avoids per-frame GC churn)
let scratchCanvas: HTMLCanvasElement | null = null;
function getScratchCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === "undefined") {
    return null;
  }
  if (!scratchCanvas) {
    scratchCanvas = document.createElement("canvas");
  }
  if (scratchCanvas.width !== w) scratchCanvas.width = w;
  if (scratchCanvas.height !== h) scratchCanvas.height = h;
  return scratchCanvas;
}

/**
 * Applies a Stage 9 creative, retro, or lens/geometry effect directly to the
 * pixels inside `[destX, destY, destWidth, destHeight]` on `targetCtx`.
 *
 * Works identically for live camera frames (`maxProcessEdge = 460`) and
 * captured-photo/export rendering (`maxProcessEdge = 1100`).
 */
export function applyCameraEffectToRegion(
  targetCtx: CanvasRenderingContext2D,
  sourceCanvasOrRegion: HTMLCanvasElement,
  destX: number,
  destY: number,
  destWidth: number,
  destHeight: number,
  effectId: CameraEffectId,
  intensity: number,
  maxProcessEdge = 480
): void {
  if (effectId === "none" || destWidth <= 1 || destHeight <= 1) {
    return;
  }

  const t = sanitizeEffectIntensity(intensity) / 100;

  // Fast pure-2D effects that don't require ImageData pixel loops
  if (effectId === "flip-vertical") {
    targetCtx.save();
    targetCtx.translate(destX, destY + destHeight);
    targetCtx.scale(1, -1);
    targetCtx.drawImage(sourceCanvasOrRegion, 0, 0, destWidth, destHeight);
    targetCtx.restore();
    return;
  }

  if (effectId === "mirror-quad") {
    const hw = destWidth / 2;
    const hh = destHeight / 2;
    const sw = sourceCanvasOrRegion.width / 2;
    const sh = sourceCanvasOrRegion.height / 2;
    // Top-left (normal)
    targetCtx.drawImage(sourceCanvasOrRegion, 0, 0, sw, sh, destX, destY, hw, hh);
    // Top-right (mirror X)
    targetCtx.save();
    targetCtx.translate(destX + destWidth, destY);
    targetCtx.scale(-1, 1);
    targetCtx.drawImage(sourceCanvasOrRegion, 0, 0, sw, sh, 0, 0, hw, hh);
    targetCtx.restore();
    // Bottom-left (mirror Y)
    targetCtx.save();
    targetCtx.translate(destX, destY + destHeight);
    targetCtx.scale(1, -1);
    targetCtx.drawImage(sourceCanvasOrRegion, 0, 0, sw, sh, 0, 0, hw, hh);
    targetCtx.restore();
    // Bottom-right (mirror X & Y)
    targetCtx.save();
    targetCtx.translate(destX + destWidth, destY + destHeight);
    targetCtx.scale(-1, -1);
    targetCtx.drawImage(sourceCanvasOrRegion, 0, 0, sw, sh, 0, 0, hw, hh);
    targetCtx.restore();
    return;
  }

  if (effectId === "pixelate") {
    const pixelFactor = Math.max(8, Math.round(48 - t * 34));
    const tinyW = Math.max(12, Math.round((destWidth / Math.max(destWidth, destHeight)) * pixelFactor * 2));
    const tinyH = Math.max(12, Math.round((destHeight / Math.max(destWidth, destHeight)) * pixelFactor * 2));
    const tiny = getScratchCanvas(tinyW, tinyH);
    const tinyCtx = tiny?.getContext("2d");
    if (tiny && tinyCtx) {
      tinyCtx.imageSmoothingEnabled = true;
      tinyCtx.drawImage(sourceCanvasOrRegion, 0, 0, tinyW, tinyH);
      targetCtx.save();
      targetCtx.imageSmoothingEnabled = false;
      targetCtx.drawImage(tiny, 0, 0, tinyW, tinyH, destX, destY, destWidth, destHeight);
      targetCtx.restore();
    }
    return;
  }

  if (effectId === "scanlines") {
    targetCtx.drawImage(sourceCanvasOrRegion, destX, destY, destWidth, destHeight);
    targetCtx.save();
    const step = Math.max(3, Math.round(destHeight / 120));
    targetCtx.fillStyle = `rgba(14, 10, 18, ${(0.18 + t * 0.34).toFixed(3)})`;
    for (let y = destY; y < destY + destHeight; y += step * 2) {
      targetCtx.fillRect(destX, y, destWidth, step);
    }
    targetCtx.restore();
    return;
  }

  if (effectId === "glitch") {
    targetCtx.drawImage(sourceCanvasOrRegion, destX, destY, destWidth, destHeight);
    const slices = Math.max(4, Math.round(5 + t * 9));
    const srcW = sourceCanvasOrRegion.width;
    const srcH = sourceCanvasOrRegion.height;
    for (let i = 0; i < slices; i += 1) {
      const bandYNorm = ((i * 19 + 7) % 100) / 100;
      const bandHNorm = 0.03 + ((i * 7) % 5) * 0.015;
      const shift = (((i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 7)) * t) / 100;
      const sy = bandYNorm * srcH;
      const sh = Math.max(2, bandHNorm * srcH);
      const dy = destY + bandYNorm * destHeight;
      const dh = bandHNorm * destHeight;
      targetCtx.drawImage(
        sourceCanvasOrRegion,
        0,
        sy,
        srcW,
        sh,
        destX + shift * destWidth,
        dy,
        destWidth,
        dh
      );
    }
    targetCtx.save();
    targetCtx.globalCompositeOperation = "screen";
    targetCtx.globalAlpha = 0.28 * t;
    targetCtx.drawImage(
      sourceCanvasOrRegion,
      destX + destWidth * 0.018 * t,
      destY,
      destWidth,
      destHeight
    );
    targetCtx.restore();
    return;
  }

  // Pixel-buffer / Lens-warp effects on a capped working resolution
  const scale = Math.min(
    1,
    maxProcessEdge / Math.max(sourceCanvasOrRegion.width, sourceCanvasOrRegion.height)
  );
  const pw = Math.max(32, Math.round(sourceCanvasOrRegion.width * scale));
  const ph = Math.max(32, Math.round(sourceCanvasOrRegion.height * scale));
  const work = getScratchCanvas(pw, ph);
  const workCtx = work?.getContext("2d", { willReadFrequently: true });
  if (!work || !workCtx) {
    targetCtx.drawImage(sourceCanvasOrRegion, destX, destY, destWidth, destHeight);
    return;
  }

  workCtx.drawImage(sourceCanvasOrRegion, 0, 0, pw, ph);
  const srcData = workCtx.getImageData(0, 0, pw, ph);
  const outData = workCtx.createImageData(pw, ph);
  const src = srcData.data;
  const dst = outData.data;

  if (
    effectId === "fisheye" ||
    effectId === "bulge" ||
    effectId === "pinch" ||
    effectId === "stretch" ||
    effectId === "wave"
  ) {
    const cx = pw / 2;
    const cy = ph / 2;
    const maxR = Math.hypot(cx, cy);

    for (let y = 0; y < ph; y += 1) {
      for (let x = 0; x < pw; x += 1) {
        let sx = x;
        let sy = y;

        if (effectId === "stretch") {
          const nx = (x - cx) / cx;
          const factor = 1 + t * 0.75 * (1 - nx * nx);
          sx = cx + ((x - cx) / factor);
        } else if (effectId === "wave") {
          const amp = (4 + t * 14) * (pw / 320);
          sx = x + Math.sin((y / ph) * Math.PI * 6) * amp;
          sy = y + Math.cos((x / pw) * Math.PI * 5) * (amp * 0.45);
        } else {
          const dx = (x - cx) / maxR;
          const dy = (y - cy) / maxR;
          const r = Math.hypot(dx, dy);
          if (r > 0.0001 && r < 1) {
            let nr = r;
            if (effectId === "fisheye") {
              nr = Math.pow(r, 1 + t * 0.85);
            } else if (effectId === "bulge") {
              nr = r * (1 - t * 0.48 * (1 - r));
            } else if (effectId === "pinch") {
              nr = r * (1 + t * 0.65 * (1 - r));
            }
            const ratio = nr / r;
            sx = cx + dx * ratio * maxR;
            sy = cy + dy * ratio * maxR;
          }
        }

        const ix = clamp(Math.round(sx), 0, pw - 1);
        const iy = clamp(Math.round(sy), 0, ph - 1);
        const si = (iy * pw + ix) * 4;
        const di = (y * pw + x) * 4;
        dst[di] = src[si];
        dst[di + 1] = src[si + 1];
        dst[di + 2] = src[si + 2];
        dst[di + 3] = src[si + 3];
      }
    }
  } else if (effectId === "rgb-split" || effectId === "vhs") {
    const shiftPx = Math.max(2, Math.round((pw * 0.028) * t));
    for (let y = 0; y < ph; y += 1) {
      const scanDim = effectId === "vhs" && y % 3 === 0 ? 0.82 : 1;
      const trackingWobble =
        effectId === "vhs" && y > ph * 0.78 && y < ph * 0.85
          ? Math.round(Math.sin(y * 0.7) * shiftPx * 1.4)
          : 0;

      for (let x = 0; x < pw; x += 1) {
        const rx = clamp(x - shiftPx + trackingWobble, 0, pw - 1);
        const gx = clamp(x + trackingWobble, 0, pw - 1);
        const bx = clamp(x + shiftPx + trackingWobble, 0, pw - 1);
        const di = (y * pw + x) * 4;
        dst[di] = Math.round(src[(y * pw + rx) * 4] * scanDim);
        dst[di + 1] = Math.round(src[(y * pw + gx) * 4 + 1] * scanDim);
        dst[di + 2] = Math.round(src[(y * pw + bx) * 4 + 2] * scanDim);
        dst[di + 3] = src[di + 3];
      }
    }
  } else {
    // Color-table creative effects: posterize, duotone, thermal, threshold, motion-trails fallback
    const levels = Math.max(2, Math.round(7 - t * 4));
    const step = 255 / (levels - 1);
    const thresh = 75 + t * 90;

    for (let i = 0; i < src.length; i += 4) {
      const r = src[i];
      const g = src[i + 1];
      const b = src[i + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;

      if (effectId === "posterize") {
        dst[i] = Math.round(Math.round(r / step) * step);
        dst[i + 1] = Math.round(Math.round(g / step) * step);
        dst[i + 2] = Math.round(Math.round(b / step) * step);
      } else if (effectId === "threshold") {
        const v = luma >= thresh ? 255 : 24;
        dst[i] = v;
        dst[i + 1] = v;
        dst[i + 2] = v;
      } else if (effectId === "duotone") {
        const norm = luma / 255;
        // Deep plum (#4a2040) to soft baby pink (#ffdbe9)
        const dr = 74 + norm * (255 - 74);
        const dg = 32 + norm * (219 - 32);
        const db = 64 + norm * (233 - 64);
        dst[i] = Math.round(r * (1 - t) + dr * t);
        dst[i + 1] = Math.round(g * (1 - t) + dg * t);
        dst[i + 2] = Math.round(b * (1 - t) + db * t);
      } else if (effectId === "thermal") {
        const norm = luma / 255;
        let tr = 0;
        let tg = 0;
        let tb = 0;
        if (norm < 0.33) {
          const k = norm / 0.33;
          tr = 20 + k * 110;
          tg = 10;
          tb = 90 + k * 140;
        } else if (norm < 0.66) {
          const k = (norm - 0.33) / 0.33;
          tr = 130 + k * 125;
          tg = 10 + k * 90;
          tb = 230 - k * 190;
        } else {
          const k = (norm - 0.66) / 0.34;
          tr = 255;
          tg = 100 + k * 155;
          tb = 40 + k * 180;
        }
        dst[i] = Math.round(r * (1 - t) + tr * t);
        dst[i + 1] = Math.round(g * (1 - t) + tg * t);
        dst[i + 2] = Math.round(b * (1 - t) + tb * t);
      } else {
        dst[i] = r;
        dst[i + 1] = g;
        dst[i + 2] = b;
      }
      dst[i + 3] = src[i + 3];
    }
  }

  workCtx.putImageData(outData, 0, 0);
  targetCtx.drawImage(work, 0, 0, pw, ph, destX, destY, destWidth, destHeight);
}
