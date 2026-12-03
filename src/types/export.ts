export const EXPORT_FORMATS = ["png", "jpeg"] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

export const EXPORT_QUALITY_PRESETS = [
  "standard",
  "high",
  "maximum",
] as const;
export type ExportQualityPreset = (typeof EXPORT_QUALITY_PRESETS)[number];

export const EXPORT_ASPECT_OPTIONS = [
  "layout",
  "square",
  "portrait-4-5",
  "story-9-16",
] as const;
export type ExportAspectOption = (typeof EXPORT_ASPECT_OPTIONS)[number];

export interface ExportSettings {
  format: ExportFormat;
  qualityPreset: ExportQualityPreset;
  /** 0.6 to 1.0 (only applied when format === "jpeg") */
  jpegQuality: number;
  aspectOption: ExportAspectOption;
  /** Only applies when format === "png" */
  transparentBackground: boolean;
}

export interface ComputedExportDimensions {
  baseWidth: number;
  baseHeight: number;
  outputWidth: number;
  outputHeight: number;
  /** Scale multiplier passed to `renderCompositionToCanvas` */
  compositionScale: number;
  clampedByMemoryLimit: boolean;
  estimatedMegapixels: number;
}

export interface ExportValidationResult {
  valid: boolean;
  error: string | null;
}

export const MAX_EXPORT_EDGE = 4096;
export const MAX_EXPORT_PIXELS = 16_777_216; // ~16.7 MP browser-safe ceiling
export const MIN_EXPORT_EDGE = 200;

export const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  format: "png",
  qualityPreset: "high",
  jpegQuality: 0.92,
  aspectOption: "layout",
  transparentBackground: false,
};
