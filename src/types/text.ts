export const TEXT_FONT_FAMILY_IDS = [
  "editorial-serif",
  "modern-sans",
  "handwritten",
  "retro-mono",
  "y2k-display",
  "meme-impact",
] as const;

export type TextFontFamilyId = (typeof TEXT_FONT_FAMILY_IDS)[number];

export type TextAlign = "left" | "center" | "right";

export type TextCurveMode = "none" | "arch-up" | "arch-down";

export const TEXT_PRESET_IDS = [
  "coquette-caption",
  "y2k-title",
  "retro-timestamp",
  "meme-caption",
  "magazine-headline",
  "minimal-label",
  "handwritten-note",
  "scrapbook-caption",
] as const;

export type TextPresetId = (typeof TEXT_PRESET_IDS)[number];

export interface TextLayerStyle {
  fontFamily: TextFontFamilyId;
  fontWeight: 400 | 500 | 600 | 700 | 800;
  italic: boolean;
  uppercase: boolean;
  /** Font size in logical units relative to a 1000px reference surface edge (16..120) */
  fontSize: number;
  color: string;
  align: TextAlign;
  /** Extra spacing between characters in logical px (-4..24) */
  letterSpacing: number;
  /** Line height multiplier (0.9..2.0) */
  lineHeight: number;
  /** Opacity (0.1..1) */
  opacity: number;
  strokeEnabled: boolean;
  strokeColor: string;
  strokeWidth: number;
  shadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  backgroundEnabled: boolean;
  backgroundColor: string;
  backgroundPadding: number;
  backgroundRadius: number;
  curveMode: TextCurveMode;
  /** Curve arc intensity (10..100) */
  curveAmount: number;
}

export interface PlacedTextLayer {
  id: string;
  text: string;
  /** Normalized center X relative to surface width (-0.1..1.1) */
  x: number;
  /** Normalized center Y relative to surface height (-0.1..1.1) */
  y: number;
  /** Uniform scale multiplier (0.35..3.5) */
  scale: number;
  /** Clockwise rotation in degrees (-180..180) */
  rotation: number;
  style: TextLayerStyle;
  presetId: TextPresetId | null;
}

export type TextTargetScope =
  | { kind: "composition" }
  | { kind: "photo"; photoId: string };

export type TextLayerDirection = "forward" | "backward" | "front" | "back";

export interface ComputedTextLayerBox {
  cx: number;
  cy: number;
  width: number;
  height: number;
  rotationRad: number;
}

export interface TextFontOption {
  id: TextFontFamilyId;
  label: string;
  cssVar: string;
  canvasFamily: string;
  sample: string;
}

export interface TextPresetDefinition {
  id: TextPresetId;
  name: string;
  tagline: string;
  defaultText: string;
  badgeBg: string;
  badgeText: string;
  style: TextLayerStyle;
}

export const TEXT_SIZE_LIMITS = {
  min: 18,
  max: 120,
  step: 2,
  default: 46,
} as const;

export const TEXT_SCALE_LIMITS = {
  min: 0.35,
  max: 3.5,
  step: 0.05,
  default: 1,
} as const;

export const TEXT_ROTATION_LIMITS = {
  min: -180,
  max: 180,
  step: 1,
  default: 0,
} as const;

export const TEXT_LETTER_SPACING_LIMITS = {
  min: -4,
  max: 24,
  step: 1,
  default: 0,
} as const;

export const TEXT_LINE_HEIGHT_LIMITS = {
  min: 0.9,
  max: 2.0,
  step: 0.05,
  default: 1.2,
} as const;

export const TEXT_OPACITY_LIMITS = {
  min: 0.1,
  max: 1,
  step: 0.05,
  default: 1,
} as const;

export const TEXT_CURVE_LIMITS = {
  min: 10,
  max: 100,
  step: 5,
  default: 40,
} as const;
