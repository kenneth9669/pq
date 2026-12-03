import type { CameraEffectId } from "@/types/effects";

export const FILTER_CATEGORY_IDS = [
  "essential",
  "analog",
  "dreamy",
  "y2k",
  "editorial",
] as const;

export type FilterCategoryId = (typeof FILTER_CATEGORY_IDS)[number];

export const FILTER_PRESET_IDS = [
  // Essential (existing 5 preserved)
  "natural",
  "pink",
  "vintage",
  "soft",
  "bw",
  // Analog & Film
  "disposable",
  "film-35mm",
  "warm-film",
  "faded-film",
  "film-grain",
  "light-leak",
  "flash-photo",
  // Dreamy & Aesthetic
  "dream-glow",
  "soft-focus",
  "pastel-dream",
  "warm-sunset",
  "cool-blue",
  "rosy",
  "golden-hour",
  // Y2K & Experimental
  "y2k-flash",
  "cyber",
  "chrome",
  "high-contrast",
  "color-invert",
  // Classic & Editorial
  "cinematic",
  "moody",
  "matte",
  "noir",
] as const;

export type FilterPresetId = (typeof FILTER_PRESET_IDS)[number];

export interface PhotoToneAdjustments {
  /** -100 to 100 (0 is neutral) */
  brightness: number;
  /** -100 to 100 (0 is neutral) */
  contrast: number;
  /** -100 to 100 (0 is neutral) */
  saturation: number;
  /** -100 (cool) to 100 (warm); 0 is neutral */
  warmth: number;
}

export interface PhotoCropSettings {
  /** 1.0 (full cover fit) to 3.0 (tight zoom) */
  zoom: number;
  /** -1.0 (left edge) to 1.0 (right edge); 0 is centered */
  panX: number;
  /** -1.0 (top edge) to 1.0 (bottom edge); 0 is centered */
  panY: number;
}

export interface PhotoEditState {
  preset: FilterPresetId;
  adjustments: PhotoToneAdjustments;
  crop: PhotoCropSettings;
  /** Optional Stage 9 creative/lens/retro effect applied non-destructively */
  effectId?: CameraEffectId;
  /** 10..100 */
  effectIntensity?: number;
}

export interface FilterPresetDefinition {
  id: FilterPresetId;
  name: string;
  category: FilterCategoryId;
  tagline: string;
  swatchGradient: string;
  defaultAdjustments: PhotoToneAdjustments;
}

export const ADJUSTMENT_LIMITS = {
  min: -100,
  max: 100,
  step: 1,
  default: 0,
} as const;

export const CROP_ZOOM_LIMITS = {
  min: 1,
  max: 3,
  step: 0.05,
  default: 1,
} as const;

export const CROP_PAN_LIMITS = {
  min: -1,
  max: 1,
  step: 0.02,
  default: 0,
} as const;

export const DEFAULT_TONE_ADJUSTMENTS: PhotoToneAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
};

export const DEFAULT_CROP_SETTINGS: PhotoCropSettings = {
  zoom: 1,
  panX: 0,
  panY: 0,
};

export const DEFAULT_PHOTO_EDIT_STATE: PhotoEditState = {
  preset: "natural",
  adjustments: { ...DEFAULT_TONE_ADJUSTMENTS },
  crop: { ...DEFAULT_CROP_SETTINGS },
  effectId: "none",
  effectIntensity: 65,
};
