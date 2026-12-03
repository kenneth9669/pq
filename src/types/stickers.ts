export const BUILTIN_STICKER_CATEGORIES = [
  "emojis",
  "coquette",
  "goofy",
  "y2k",
  "retro",
  "dreamy",
  "editorial",
] as const;

export type BuiltinStickerCategoryId =
  (typeof BUILTIN_STICKER_CATEGORIES)[number];

export type StickerCategoryId = BuiltinStickerCategoryId | "custom";

export interface StickerCategoryMeta {
  id: StickerCategoryId;
  label: string;
  shortLabel: string;
  icon: string;
  vibe: string;
  accentBg: string;
  accentText: string;
}

export type StickerSourceKind = "emoji" | "svg" | "uploaded-png";

export interface CatalogStickerItem {
  id: string;
  name: string;
  category: StickerCategoryId;
  kind: StickerSourceKind;
  /** Unicode emoji string when kind === "emoji" */
  emoji?: string;
  /** Data URL (for built-in SVG) or blob object URL (for uploaded PNG) */
  imageSrc?: string;
  /** Intrinsic width-to-height ratio (1 for square) */
  aspectRatio: number;
  /** Searchable keywords */
  tags: readonly string[];
}

export interface UploadedStickerAsset {
  id: string;
  name: string;
  blob: Blob;
  objectUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  createdAt: number;
}

export type StickerTargetScope =
  | { kind: "composition" }
  | { kind: "photo"; photoId: string };

export interface PlacedSticker {
  id: string;
  stickerId: string;
  /** Normalized center X relative to target surface width (0..1; slight overflow allowed) */
  x: number;
  /** Normalized center Y relative to target surface height (0..1; slight overflow allowed) */
  y: number;
  /** Multiplier applied to base surface-relative sticker size (0.25..4.0) */
  scale: number;
  /** Clockwise rotation in degrees (-180..180) */
  rotation: number;
  /** Optional horizontal mirror flip */
  flipX: boolean;
}

export type StickerLayerDirection = "forward" | "backward" | "front" | "back";

export interface ComputedStickerBox {
  cx: number;
  cy: number;
  width: number;
  height: number;
  rotationRad: number;
}

export const STICKER_SCALE_LIMITS = {
  min: 0.25,
  max: 4,
  step: 0.05,
  default: 1,
} as const;

export const STICKER_ROTATION_LIMITS = {
  min: -180,
  max: 180,
  step: 1,
  default: 0,
} as const;

export const STICKER_POSITION_LIMITS = {
  min: -0.15,
  max: 1.15,
} as const;

export const MAX_CUSTOM_STICKER_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_CUSTOM_STICKER_DIMENSION = 4096;
