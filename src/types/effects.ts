export const CAMERA_EFFECT_CATEGORIES = [
  "lens",
  "retro",
  "creative",
] as const;

export type CameraEffectCategoryId = (typeof CAMERA_EFFECT_CATEGORIES)[number];

export const CAMERA_EFFECT_IDS = [
  "none",
  // Lens & Geometry
  "fisheye",
  "bulge",
  "pinch",
  "stretch",
  "mirror-quad",
  "flip-vertical",
  "wave",
  // Retro Video
  "vhs",
  "scanlines",
  "rgb-split",
  "glitch",
  "pixelate",
  // Creative & Experimental
  "posterize",
  "duotone",
  "thermal",
  "threshold",
  "motion-trails",
] as const;

export type CameraEffectId = (typeof CAMERA_EFFECT_IDS)[number];

export interface CameraEffectDefinition {
  id: CameraEffectId;
  name: string;
  category: CameraEffectCategoryId | "none";
  description: string;
  supportsIntensity: boolean;
  defaultIntensity: number;
  /** True when the effect relies on multi-frame temporal trails in live camera mode */
  liveTemporalOnly?: boolean;
}

export const EFFECT_INTENSITY_LIMITS = {
  min: 10,
  max: 100,
  step: 5,
  default: 65,
} as const;

export interface ActiveCameraEffectConfig {
  effectId: CameraEffectId;
  intensity: number;
}
