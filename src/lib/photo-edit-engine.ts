import { computeCoverCrop } from "@/lib/layout-engine/geometry";
import {
  applyCameraEffectToRegion,
  sanitizeEffectIntensity,
} from "@/lib/effects/pixel-effects";
import type { CropRect } from "@/types/layout";
import { EFFECT_INTENSITY_LIMITS, type CameraEffectId } from "@/types/effects";
import {
  ADJUSTMENT_LIMITS,
  CROP_PAN_LIMITS,
  CROP_ZOOM_LIMITS,
  DEFAULT_CROP_SETTINGS,
  DEFAULT_PHOTO_EDIT_STATE,
  DEFAULT_TONE_ADJUSTMENTS,
  type FilterCategoryId,
  type FilterPresetDefinition,
  type FilterPresetId,
  type PhotoCropSettings,
  type PhotoEditState,
  type PhotoToneAdjustments,
} from "@/types/photo-edit";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export const FILTER_CATEGORIES: readonly {
  id: FilterCategoryId;
  label: string;
}[] = [
  { id: "essential", label: "Essential" },
  { id: "analog", label: "Analog & Film" },
  { id: "dreamy", label: "Dreamy" },
  { id: "y2k", label: "Y2K & Bold" },
  { id: "editorial", label: "Editorial" },
] as const;

export const FILTER_PRESETS: readonly FilterPresetDefinition[] = [
  // Essential (5 existing preserved)
  {
    id: "natural",
    name: "Natural",
    category: "essential",
    tagline: "True-to-life color & clean balance",
    swatchGradient: "linear-gradient(135deg, #fff8f8 0%, #ead5de 100%)",
    defaultAdjustments: { brightness: 0, contrast: 0, saturation: 0, warmth: 0 },
  },
  {
    id: "pink",
    name: "Pink",
    category: "essential",
    tagline: "Dreamy rose blush & warm glow",
    swatchGradient: "linear-gradient(135deg, #ffdbe9 0%, #e48cab 100%)",
    defaultAdjustments: { brightness: 8, contrast: -4, saturation: 14, warmth: 10 },
  },
  {
    id: "vintage",
    name: "Vintage",
    category: "essential",
    tagline: "Warm nostalgic film & velvet shadows",
    swatchGradient: "linear-gradient(135deg, #f6e4cd 0%, #b88974 100%)",
    defaultAdjustments: { brightness: 4, contrast: -8, saturation: -22, warmth: 28 },
  },
  {
    id: "soft",
    name: "Soft",
    category: "essential",
    tagline: "Airy pastel lift & gentle contrast",
    swatchGradient: "linear-gradient(135deg, #fff5f8 0%, #f3cedd 100%)",
    defaultAdjustments: { brightness: 12, contrast: -18, saturation: -8, warmth: 8 },
  },
  {
    id: "bw",
    name: "Black & White",
    category: "essential",
    tagline: "Classic monochrome with rich contrast",
    swatchGradient: "linear-gradient(135deg, #f2f0f1 0%, #453d40 100%)",
    defaultAdjustments: { brightness: 4, contrast: 18, saturation: -100, warmth: 0 },
  },
  // Analog & Film
  {
    id: "disposable",
    name: "Disposable",
    category: "analog",
    tagline: "90s party cam punch & green-amber shadows",
    swatchGradient: "linear-gradient(135deg, #f8e5b9 0%, #7d9b84 100%)",
    defaultAdjustments: { brightness: 6, contrast: 18, saturation: 12, warmth: 18 },
  },
  {
    id: "film-35mm",
    name: "35mm Film",
    category: "analog",
    tagline: "Crisp color negative & fine analog grain",
    swatchGradient: "linear-gradient(135deg, #f5d8c8 0%, #8f6d6a 100%)",
    defaultAdjustments: { brightness: 2, contrast: 14, saturation: 6, warmth: 12 },
  },
  {
    id: "warm-film",
    name: "Warm Film",
    category: "analog",
    tagline: "Sun-baked Kodak warmth & golden mids",
    swatchGradient: "linear-gradient(135deg, #ffe2b3 0%, #c87b55 100%)",
    defaultAdjustments: { brightness: 6, contrast: 6, saturation: 10, warmth: 42 },
  },
  {
    id: "faded-film",
    name: "Faded Film",
    category: "analog",
    tagline: "Washed blacks & nostalgic thrift-store print",
    swatchGradient: "linear-gradient(135deg, #ebe0dc 0%, #9b888b 100%)",
    defaultAdjustments: { brightness: 10, contrast: -22, saturation: -26, warmth: 14 },
  },
  {
    id: "film-grain",
    name: "Film Grain",
    category: "analog",
    tagline: "Tactile 400-ISO texture & balanced tone",
    swatchGradient: "linear-gradient(135deg, #e7dde0 0%, #76666d 100%)",
    defaultAdjustments: { brightness: 2, contrast: 10, saturation: -10, warmth: 6 },
  },
  {
    id: "light-leak",
    name: "Light Leak",
    category: "analog",
    tagline: "Warm amber & magenta corner film burn",
    swatchGradient: "linear-gradient(135deg, #ff9966 0%, #ff5e8e 100%)",
    defaultAdjustments: { brightness: 8, contrast: 4, saturation: 12, warmth: 24 },
  },
  {
    id: "flash-photo",
    name: "Flash Photo",
    category: "analog",
    tagline: "Direct point-and-shoot flash pop",
    swatchGradient: "linear-gradient(135deg, #ffffff 0%, #b49aa6 100%)",
    defaultAdjustments: { brightness: 16, contrast: 24, saturation: 6, warmth: -4 },
  },
  // Dreamy & Aesthetic
  {
    id: "dream-glow",
    name: "Dream Glow",
    category: "dreamy",
    tagline: "Pearlescent halation & soft highlight bloom",
    swatchGradient: "linear-gradient(135deg, #fff0f6 0%, #f5b9d5 100%)",
    defaultAdjustments: { brightness: 16, contrast: -14, saturation: 10, warmth: 12 },
  },
  {
    id: "soft-focus",
    name: "Soft Focus",
    category: "dreamy",
    tagline: "Velvet diffusion & gentle portrait smoothness",
    swatchGradient: "linear-gradient(135deg, #fdf3f6 0%, #dfc2cf 100%)",
    defaultAdjustments: { brightness: 12, contrast: -24, saturation: -6, warmth: 6 },
  },
  {
    id: "pastel-dream",
    name: "Pastel Dream",
    category: "dreamy",
    tagline: "Cotton-candy lilac & airy blush lift",
    swatchGradient: "linear-gradient(135deg, #f3dcff 0%, #ffbfe0 100%)",
    defaultAdjustments: { brightness: 16, contrast: -16, saturation: 18, warmth: -6 },
  },
  {
    id: "warm-sunset",
    name: "Warm Sunset",
    category: "dreamy",
    tagline: "Peach-coral dusk & glowing warmth",
    swatchGradient: "linear-gradient(135deg, #ffc49b 0%, #eb7a9e 100%)",
    defaultAdjustments: { brightness: 6, contrast: 8, saturation: 24, warmth: 46 },
  },
  {
    id: "cool-blue",
    name: "Cool Blue",
    category: "dreamy",
    tagline: "Crisp sky tint & clean arctic clarity",
    swatchGradient: "linear-gradient(135deg, #e1f1ff 0%, #7daee8 100%)",
    defaultAdjustments: { brightness: 4, contrast: 8, saturation: -4, warmth: -48 },
  },
  {
    id: "rosy",
    name: "Rosy",
    category: "dreamy",
    tagline: "Berry-petal flush & romantic warmth",
    swatchGradient: "linear-gradient(135deg, #ffd1e1 0%, #cc5e87 100%)",
    defaultAdjustments: { brightness: 6, contrast: 4, saturation: 26, warmth: 14 },
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    category: "dreamy",
    tagline: "Honeyed late-afternoon sunbeam",
    swatchGradient: "linear-gradient(135deg, #ffe9a8 0%, #df9452 100%)",
    defaultAdjustments: { brightness: 10, contrast: 6, saturation: 16, warmth: 56 },
  },
  // Y2K & Experimental
  {
    id: "y2k-flash",
    name: "Y2K Flash",
    category: "y2k",
    tagline: "2000s digicam flash & magenta sheen",
    swatchGradient: "linear-gradient(135deg, #fff5fc 0%, #d471b8 100%)",
    defaultAdjustments: { brightness: 14, contrast: 32, saturation: 18, warmth: -14 },
  },
  {
    id: "cyber",
    name: "Cyber",
    category: "y2k",
    tagline: "Electric cyan-magenta neon grade",
    swatchGradient: "linear-gradient(135deg, #74f2ff 0%, #d95bff 100%)",
    defaultAdjustments: { brightness: 2, contrast: 28, saturation: 42, warmth: -32 },
  },
  {
    id: "chrome",
    name: "Chrome",
    category: "y2k",
    tagline: "Liquid metallic silver monochrome",
    swatchGradient: "linear-gradient(135deg, #ffffff 0%, #6d7380 100%)",
    defaultAdjustments: { brightness: 8, contrast: 42, saturation: -100, warmth: -10 },
  },
  {
    id: "high-contrast",
    name: "High Contrast",
    category: "y2k",
    tagline: "Bold graphic punch & vivid pop",
    swatchGradient: "linear-gradient(135deg, #ffe7f1 0%, #2a1820 100%)",
    defaultAdjustments: { brightness: 2, contrast: 52, saturation: 22, warmth: 0 },
  },
  {
    id: "color-invert",
    name: "Color Invert",
    category: "y2k",
    tagline: "Negative film inversion & surreal hues",
    swatchGradient: "linear-gradient(135deg, #4ef2d2 0%, #3a194d 100%)",
    defaultAdjustments: { brightness: 0, contrast: 12, saturation: 10, warmth: 0 },
  },
  // Classic & Editorial
  {
    id: "cinematic",
    name: "Cinematic",
    category: "editorial",
    tagline: "Teal shadows, warm skin & movie depth",
    swatchGradient: "linear-gradient(135deg, #f3c89f 0%, #386978 100%)",
    defaultAdjustments: { brightness: -4, contrast: 22, saturation: -6, warmth: 8 },
  },
  {
    id: "moody",
    name: "Moody",
    category: "editorial",
    tagline: "Deep velvety shadows & muted richness",
    swatchGradient: "linear-gradient(135deg, #b89ea6 0%, #34252b 100%)",
    defaultAdjustments: { brightness: -14, contrast: 20, saturation: -24, warmth: -8 },
  },
  {
    id: "matte",
    name: "Matte",
    category: "editorial",
    tagline: "Editorial low-contrast lifted blacks",
    swatchGradient: "linear-gradient(135deg, #f3e9ec 0%, #8b7a80 100%)",
    defaultAdjustments: { brightness: 8, contrast: -26, saturation: -14, warmth: 4 },
  },
  {
    id: "noir",
    name: "Noir",
    category: "editorial",
    tagline: "Dramatic silver-screen B&W vignette",
    swatchGradient: "linear-gradient(135deg, #d7d2d4 0%, #171214 100%)",
    defaultAdjustments: { brightness: -8, contrast: 44, saturation: -100, warmth: 0 },
  },
] as const;

const PRESET_BY_ID: Record<FilterPresetId, FilterPresetDefinition> =
  FILTER_PRESETS.reduce(
    (acc, preset) => {
      acc[preset.id] = preset;
      return acc;
    },
    {} as Record<FilterPresetId, FilterPresetDefinition>
  );

export function getFilterPresetDefinition(
  presetId: FilterPresetId
): FilterPresetDefinition {
  return PRESET_BY_ID[presetId];
}

export function clonePhotoEditState(edit: PhotoEditState): PhotoEditState {
  return {
    preset: edit.preset,
    adjustments: { ...edit.adjustments },
    crop: { ...edit.crop },
    effectId: edit.effectId ?? "none",
    effectIntensity: sanitizeEffectIntensity(
      edit.effectIntensity ?? EFFECT_INTENSITY_LIMITS.default
    ),
  };
}

export function sanitizeToneAdjustments(
  adjustments: PhotoToneAdjustments
): PhotoToneAdjustments {
  return {
    brightness: Math.round(
      clamp(adjustments.brightness, ADJUSTMENT_LIMITS.min, ADJUSTMENT_LIMITS.max)
    ),
    contrast: Math.round(
      clamp(adjustments.contrast, ADJUSTMENT_LIMITS.min, ADJUSTMENT_LIMITS.max)
    ),
    saturation: Math.round(
      clamp(adjustments.saturation, ADJUSTMENT_LIMITS.min, ADJUSTMENT_LIMITS.max)
    ),
    warmth: Math.round(
      clamp(adjustments.warmth, ADJUSTMENT_LIMITS.min, ADJUSTMENT_LIMITS.max)
    ),
  };
}

export function sanitizeCropSettings(
  crop: PhotoCropSettings
): PhotoCropSettings {
  return {
    zoom: Number(
      clamp(crop.zoom, CROP_ZOOM_LIMITS.min, CROP_ZOOM_LIMITS.max).toFixed(3)
    ),
    panX: Number(
      clamp(crop.panX, CROP_PAN_LIMITS.min, CROP_PAN_LIMITS.max).toFixed(4)
    ),
    panY: Number(
      clamp(crop.panY, CROP_PAN_LIMITS.min, CROP_PAN_LIMITS.max).toFixed(4)
    ),
  };
}

export function arePhotoEditsEqual(
  a: PhotoEditState,
  b: PhotoEditState
): boolean {
  const aEffect: CameraEffectId = a.effectId ?? "none";
  const bEffect: CameraEffectId = b.effectId ?? "none";
  const aIntensity =
    aEffect === "none"
      ? EFFECT_INTENSITY_LIMITS.default
      : sanitizeEffectIntensity(a.effectIntensity);
  const bIntensity =
    bEffect === "none"
      ? EFFECT_INTENSITY_LIMITS.default
      : sanitizeEffectIntensity(b.effectIntensity);

  return (
    a.preset === b.preset &&
    a.adjustments.brightness === b.adjustments.brightness &&
    a.adjustments.contrast === b.adjustments.contrast &&
    a.adjustments.saturation === b.adjustments.saturation &&
    a.adjustments.warmth === b.adjustments.warmth &&
    aEffect === bEffect &&
    aIntensity === bIntensity &&
    Math.abs(a.crop.zoom - b.crop.zoom) < 0.0005 &&
    Math.abs(a.crop.panX - b.crop.panX) < 0.0005 &&
    Math.abs(a.crop.panY - b.crop.panY) < 0.0005
  );
}

export function isDefaultPhotoEdit(
  edit: PhotoEditState | null | undefined
): boolean {
  if (!edit) {
    return true;
  }
  return arePhotoEditsEqual(edit, DEFAULT_PHOTO_EDIT_STATE);
}

export function isDefaultCrop(crop: PhotoCropSettings): boolean {
  return (
    Math.abs(crop.zoom - DEFAULT_CROP_SETTINGS.zoom) < 0.0005 &&
    Math.abs(crop.panX - DEFAULT_CROP_SETTINGS.panX) < 0.0005 &&
    Math.abs(crop.panY - DEFAULT_CROP_SETTINGS.panY) < 0.0005
  );
}

export function isDefaultAdjustments(
  adjustments: PhotoToneAdjustments
): boolean {
  return (
    adjustments.brightness === DEFAULT_TONE_ADJUSTMENTS.brightness &&
    adjustments.contrast === DEFAULT_TONE_ADJUSTMENTS.contrast &&
    adjustments.saturation === DEFAULT_TONE_ADJUSTMENTS.saturation &&
    adjustments.warmth === DEFAULT_TONE_ADJUSTMENTS.warmth
  );
}

/**
 * Computes aspect-preserving source crop coordinates incorporating per-photo
 * zoom (1.0x–3.0x) and normalized pan/reposition offsets (-1..1).
 * Never stretches, distorts, or samples outside the source image bounds.
 */
export function computeEditedCrop(
  srcWidth: number,
  srcHeight: number,
  destWidth: number,
  destHeight: number,
  crop?: PhotoCropSettings | null
): CropRect {
  const base = computeCoverCrop(srcWidth, srcHeight, destWidth, destHeight);
  if (!crop || isDefaultCrop(crop)) {
    // Note: even at zoom=1, non-zero panX/panY shifts within base cover slack;
    // isDefaultCrop is only true when zoom===1 && panX===0 && panY===0.
    return base;
  }

  const zoom = clamp(crop.zoom, CROP_ZOOM_LIMITS.min, CROP_ZOOM_LIMITS.max);
  const panX = clamp(crop.panX, CROP_PAN_LIMITS.min, CROP_PAN_LIMITS.max);
  const panY = clamp(crop.panY, CROP_PAN_LIMITS.min, CROP_PAN_LIMITS.max);

  const sWidth = base.sWidth / zoom;
  const sHeight = base.sHeight / zoom;

  const maxShiftX = Math.max(0, (srcWidth - sWidth) / 2);
  const maxShiftY = Math.max(0, (srcHeight - sHeight) / 2);

  const centerX = srcWidth / 2 + panX * maxShiftX;
  const centerY = srcHeight / 2 + panY * maxShiftY;

  const sx = clamp(centerX - sWidth / 2, 0, Math.max(0, srcWidth - sWidth));
  const sy = clamp(centerY - sHeight / 2, 0, Math.max(0, srcHeight - sHeight));

  return {
    sx,
    sy,
    sWidth,
    sHeight,
  };
}

/**
 * Builds the CSS/Canvas 2D filter string for brightness, contrast, saturation,
 * and preset optical curves.
 */
export function buildCanvasFilterString(edit: PhotoEditState): string {
  const { brightness, contrast, saturation } = sanitizeToneAdjustments(
    edit.adjustments
  );

  const brightnessPct = Math.max(15, Math.round((1 + brightness / 125) * 100));
  const contrastPct = Math.max(20, Math.round((1 + contrast / 115) * 100));
  const saturationPct = Math.max(0, Math.round((1 + saturation / 100) * 100));

  const parts: string[] = [
    `brightness(${brightnessPct}%)`,
    `contrast(${contrastPct}%)`,
    `saturate(${saturationPct}%)`,
  ];

  if (edit.preset === "vintage") {
    parts.push("sepia(28%)");
  } else if (edit.preset === "soft") {
    parts.push("sepia(6%)");
  } else if (edit.preset === "pink") {
    parts.push("hue-rotate(-4deg)");
  } else if (edit.preset === "rosy") {
    parts.push("hue-rotate(-8deg)");
  } else if (
    (edit.preset === "bw" || edit.preset === "chrome" || edit.preset === "noir") &&
    saturation <= -95
  ) {
    parts.push("grayscale(100%)");
  } else if (edit.preset === "disposable") {
    parts.push("sepia(18%) hue-rotate(-3deg)");
  } else if (edit.preset === "film-35mm") {
    parts.push("sepia(14%)");
  } else if (edit.preset === "warm-film") {
    parts.push("sepia(24%)");
  } else if (edit.preset === "faded-film") {
    parts.push("sepia(14%)");
  } else if (edit.preset === "film-grain") {
    parts.push("sepia(10%)");
  } else if (edit.preset === "golden-hour") {
    parts.push("sepia(18%)");
  } else if (edit.preset === "pastel-dream") {
    parts.push("hue-rotate(6deg)");
  } else if (edit.preset === "warm-sunset") {
    parts.push("hue-rotate(-8deg)");
  } else if (edit.preset === "cool-blue") {
    parts.push("hue-rotate(10deg)");
  } else if (edit.preset === "cyber") {
    parts.push("hue-rotate(22deg)");
  } else if (edit.preset === "color-invert") {
    parts.push("invert(100%)");
  }

  return parts.join(" ");
}

let grainPatternCache: CanvasPattern | null = null;
function getFilmGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (grainPatternCache) {
    return grainPatternCache;
  }
  if (typeof document === "undefined") {
    return null;
  }
  const tile = document.createElement("canvas");
  tile.width = 64;
  tile.height = 64;
  const tctx = tile.getContext("2d");
  if (!tctx) {
    return null;
  }
  const img = tctx.createImageData(64, 64);
  for (let i = 0; i < img.data.length; i += 4) {
    const idx = i / 4;
    const hash = Math.sin(idx * 12.9898 + 78.233) * 43758.5453;
    const v = Math.floor((hash - Math.floor(hash)) * 255);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 28;
  }
  tctx.putImageData(img, 0, 0);
  grainPatternCache = ctx.createPattern(tile, "repeat");
  return grainPatternCache;
}

let effectStageCanvas: HTMLCanvasElement | null = null;
function getEffectStageCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === "undefined") {
    return null;
  }
  if (!effectStageCanvas) {
    effectStageCanvas = document.createElement("canvas");
  }
  if (effectStageCanvas.width !== w) effectStageCanvas.width = w;
  if (effectStageCanvas.height !== h) effectStageCanvas.height = h;
  return effectStageCanvas;
}

function drawPresetOpticalOverlays(
  ctx: CanvasRenderingContext2D,
  edit: PhotoEditState,
  destX: number,
  destY: number,
  destWidth: number,
  destHeight: number
): void {
  const preset = edit.preset;

  if (preset === "pink") {
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = "rgba(244, 143, 177, 0.34)";
    ctx.fillRect(destX, destY, destWidth, destHeight);

    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = "rgba(252, 205, 223, 0.11)";
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "vintage") {
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = "rgba(214, 166, 114, 0.28)";
    ctx.fillRect(destX, destY, destWidth, destHeight);

    ctx.globalCompositeOperation = "lighten";
    ctx.fillStyle = "rgba(44, 30, 34, 0.09)";
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "soft" || preset === "soft-focus") {
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle =
      preset === "soft-focus"
        ? "rgba(255, 236, 244, 0.24)"
        : "rgba(255, 230, 239, 0.17)";
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "disposable") {
    ctx.globalCompositeOperation = "lighten";
    ctx.fillStyle = "rgba(24, 42, 32, 0.14)";
    ctx.fillRect(destX, destY, destWidth, destHeight);

    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = "rgba(235, 208, 128, 0.2)";
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "film-35mm" || preset === "film-grain") {
    const pattern = getFilmGrainPattern(ctx);
    if (pattern) {
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = preset === "film-grain" ? 0.55 : 0.26;
      ctx.fillStyle = pattern;
      ctx.fillRect(destX, destY, destWidth, destHeight);
      ctx.globalAlpha = 1;
    }
    if (preset === "film-35mm") {
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = "rgba(244, 198, 152, 0.16)";
      ctx.fillRect(destX, destY, destWidth, destHeight);
    }
  } else if (preset === "warm-film" || preset === "golden-hour") {
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle =
      preset === "golden-hour"
        ? "rgba(255, 186, 78, 0.34)"
        : "rgba(240, 174, 112, 0.28)";
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "faded-film" || preset === "matte") {
    ctx.globalCompositeOperation = "lighten";
    ctx.fillStyle =
      preset === "faded-film"
        ? "rgba(56, 44, 48, 0.18)"
        : "rgba(42, 34, 38, 0.16)";
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "light-leak") {
    const grad = ctx.createRadialGradient(
      destX + destWidth * 0.92,
      destY + destHeight * 0.12,
      destWidth * 0.04,
      destX + destWidth * 0.72,
      destY + destHeight * 0.25,
      Math.max(destWidth, destHeight) * 0.85
    );
    grad.addColorStop(0, "rgba(255, 168, 76, 0.58)");
    grad.addColorStop(0.45, "rgba(255, 90, 148, 0.3)");
    grad.addColorStop(1, "rgba(255, 90, 148, 0)");
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = grad;
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "flash-photo" || preset === "y2k-flash") {
    const cx = destX + destWidth / 2;
    const cy = destY + destHeight * 0.45;
    const rad = ctx.createRadialGradient(
      cx,
      cy,
      destWidth * 0.1,
      cx,
      cy,
      Math.max(destWidth, destHeight) * 0.7
    );
    rad.addColorStop(
      0,
      preset === "y2k-flash"
        ? "rgba(255, 224, 248, 0.24)"
        : "rgba(255, 255, 255, 0.22)"
    );
    rad.addColorStop(1, "rgba(18, 10, 22, 0.3)");
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = rad;
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "dream-glow") {
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = "rgba(255, 222, 240, 0.22)";
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "pastel-dream") {
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = "rgba(240, 210, 255, 0.22)";
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "warm-sunset") {
    const grad = ctx.createLinearGradient(destX, destY, destX, destY + destHeight);
    grad.addColorStop(0, "rgba(255, 164, 110, 0.26)");
    grad.addColorStop(1, "rgba(232, 98, 152, 0.24)");
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = grad;
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "cool-blue") {
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = "rgba(116, 178, 255, 0.28)";
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "rosy") {
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = "rgba(232, 102, 148, 0.36)";
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "cyber") {
    const grad = ctx.createLinearGradient(destX, destY, destX + destWidth, destY + destHeight);
    grad.addColorStop(0, "rgba(42, 232, 255, 0.24)");
    grad.addColorStop(1, "rgba(240, 56, 255, 0.26)");
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = grad;
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "cinematic") {
    const grad = ctx.createLinearGradient(destX, destY, destX, destY + destHeight);
    grad.addColorStop(0, "rgba(255, 190, 128, 0.16)");
    grad.addColorStop(1, "rgba(38, 118, 134, 0.26)");
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = grad;
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (preset === "moody" || preset === "noir") {
    const cx = destX + destWidth / 2;
    const cy = destY + destHeight / 2;
    const vig = ctx.createRadialGradient(
      cx,
      cy,
      destWidth * 0.22,
      cx,
      cy,
      Math.max(destWidth, destHeight) * 0.72
    );
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(
      1,
      preset === "noir" ? "rgba(10, 8, 10, 0.56)" : "rgba(24, 14, 20, 0.4)"
    );
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = vig;
    ctx.fillRect(destX, destY, destWidth, destHeight);
  }
}

function drawFilteredBaseAndWashes(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  crop: CropRect,
  destX: number,
  destY: number,
  destWidth: number,
  destHeight: number,
  edit: PhotoEditState
): void {
  // 1. Base filtered draw (brightness, contrast, saturation, preset curve)
  ctx.filter = buildCanvasFilterString(edit);
  ctx.drawImage(
    image,
    crop.sx,
    crop.sy,
    crop.sWidth,
    crop.sHeight,
    destX,
    destY,
    destWidth,
    destHeight
  );
  ctx.filter = "none";

  // 2. Preset optical color washes, light leaks, grain, and vignettes
  drawPresetOpticalOverlays(ctx, edit, destX, destY, destWidth, destHeight);

  // 3. Warmth / Coolness optical cast (-100 cool blue .. +100 warm golden amber)
  const warmth = clamp(
    edit.adjustments.warmth,
    ADJUSTMENT_LIMITS.min,
    ADJUSTMENT_LIMITS.max
  );
  if (warmth > 0) {
    const t = warmth / 100;
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = `rgba(255, 166, 84, ${(t * 0.42).toFixed(3)})`;
    ctx.fillRect(destX, destY, destWidth, destHeight);

    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = `rgba(255, 242, 226, ${(t * 0.16).toFixed(3)})`;
    ctx.fillRect(destX, destY, destWidth, destHeight);
  } else if (warmth < 0) {
    const t = Math.abs(warmth) / 100;
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = `rgba(98, 164, 255, ${(t * 0.42).toFixed(3)})`;
    ctx.fillRect(destX, destY, destWidth, destHeight);

    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = `rgba(226, 240, 255, ${(t * 0.16).toFixed(3)})`;
    ctx.fillRect(destX, destY, destWidth, destHeight);
  }
}

/**
 * Shared non-destructive photo drawing routine used identically by:
 * - Live `/camera` preview (with `maxEffectEdge: 460`)
 * - Single-photo interactive editor preview
 * - `/camera` Live Layout preview
 * - `/editor` Layout composition preview
 * - Final high-resolution composition rendering
 *
 * Caller should establish any desired clip path (e.g. rounded slot frame) prior
 * to calling, or rely on this helper clipping to `[destX, destY, destWidth, destHeight]`
 * so preset/warmth color washes and camera effects stay strictly inside the photo bounds.
 */
export function drawEditedPhotoToContext(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  destX: number,
  destY: number,
  destWidth: number,
  destHeight: number,
  edit?: PhotoEditState | null,
  options?: { maxEffectEdge?: number }
): CropRect {
  const crop = computeEditedCrop(
    srcWidth,
    srcHeight,
    destWidth,
    destHeight,
    edit?.crop
  );

  if (!edit || isDefaultPhotoEdit(edit)) {
    ctx.drawImage(
      image,
      crop.sx,
      crop.sy,
      crop.sWidth,
      crop.sHeight,
      destX,
      destY,
      destWidth,
      destHeight
    );
    return crop;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(destX, destY, destWidth, destHeight);
  ctx.clip();

  const effectId = edit.effectId ?? "none";
  if (effectId !== "none") {
    const stageW = Math.max(32, Math.round(destWidth));
    const stageH = Math.max(32, Math.round(destHeight));
    const stage = getEffectStageCanvas(stageW, stageH);
    const stageCtx = stage?.getContext("2d");
    if (stage && stageCtx) {
      stageCtx.save();
      stageCtx.setTransform(1, 0, 0, 1, 0, 0);
      stageCtx.clearRect(0, 0, stageW, stageH);
      drawFilteredBaseAndWashes(
        stageCtx,
        image,
        crop,
        0,
        0,
        stageW,
        stageH,
        edit
      );
      stageCtx.restore();

      applyCameraEffectToRegion(
        ctx,
        stage,
        destX,
        destY,
        destWidth,
        destHeight,
        effectId,
        sanitizeEffectIntensity(edit.effectIntensity),
        options?.maxEffectEdge ?? 1000
      );
      ctx.restore();
      return crop;
    }
  }

  drawFilteredBaseAndWashes(
    ctx,
    image,
    crop,
    destX,
    destY,
    destWidth,
    destHeight,
    edit
  );

  ctx.restore();
  return crop;
}
