export const LAYOUT_IDS = [
  "single",
  "two-photo",
  "three-strip",
  "four-strip",
  "four-grid",
  "six-collage",
] as const;

export type LayoutId = (typeof LAYOUT_IDS)[number];

export const LAYOUT_ORIENTATIONS = ["vertical", "horizontal"] as const;
export type LayoutOrientation = (typeof LAYOUT_ORIENTATIONS)[number];

export const TEMPLATE_IDS = [
  // Original 7
  "coquette",
  "minimalist",
  "kawaii",
  "retro",
  "polaroid",
  "floral",
  "hearts",
  // Stage 10 Expanded Templates (12 new)
  "magazine-cover",
  "editorial-collage",
  "asymmetric-scrapbook",
  "polaroid-wall",
  "contact-sheet",
  "digicam-gallery",
  "y2k-collage",
  "minimal-grid",
  "vintage-film-strip",
  "chaotic-collage",
  "memory-board",
  "diary-page",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export type DecorationStyle = "none" | TemplateId;

export type LayoutMode = "preset" | "playground";

export const CANVAS_ASPECT_PRESETS = [
  "original",
  "1:1",
  "4:5",
  "9:16",
  "16:9",
  "custom",
] as const;
export type CanvasAspectPreset = (typeof CANVAS_ASPECT_PRESETS)[number];

export interface CustomCanvasSize {
  width: number;
  height: number;
  aspectPreset: CanvasAspectPreset;
}

export const SCRAPBOOK_PAPER_STYLES = [
  "solid",
  "craft-paper",
  "grid-notebook",
  "polka-pastel",
  "gingham-soft",
  "retro-halftone",
  "starlight-grain",
] as const;
export type ScrapbookPaperStyle = (typeof SCRAPBOOK_PAPER_STYLES)[number];

export const SLOT_FRAME_STYLES = [
  "standard",
  "polaroid",
  "tape-top",
  "torn-paper",
  "layered-card",
] as const;
export type SlotFrameStyle = (typeof SLOT_FRAME_STYLES)[number];

export interface FreeformSlotSpec {
  id: string;
  /** Normalized center X (0.05..0.95) */
  x: number;
  /** Normalized center Y (0.05..0.95) */
  y: number;
  /** Normalized width relative to canvas width (0.12..0.95) */
  width: number;
  /** Normalized height relative to canvas height (0.12..0.95) */
  height: number;
  /** Clockwise rotation in degrees (-180..180) */
  rotation: number;
  frameStyle: SlotFrameStyle;
  shadowEnabled: boolean;
  /** Explicit photo ID or null for sequential non-duplicating assignment */
  photoId: string | null;
}

export type FreeformLayerDirection = "forward" | "backward" | "front" | "back";

export interface OrientationGridSpec {
  canvasWidth: number;
  canvasHeight: number;
  columns: number;
  rows: number;
  basePaddingX: number;
  basePaddingTop: number;
  basePaddingBottom: number;
}

export interface LayoutDefinition {
  id: LayoutId;
  name: string;
  shortName: string;
  description: string;
  slotCount: 1 | 2 | 3 | 4 | 6;
  orientations: Record<LayoutOrientation, OrientationGridSpec>;
}

export interface LayoutCustomization {
  layoutId: LayoutId;
  orientation: LayoutOrientation;
  spacing: number;
  backgroundColor: string;
  borderEnabled: boolean;
  borderWidth: number;
  borderColor: string;
  cornerRadius: number;
  decoration: DecorationStyle;
  activeTemplateId: TemplateId | null;
  /** Stage 8: preset grid vs freeform playground */
  mode?: LayoutMode;
  customCanvas?: CustomCanvasSize;
  paperTexture?: ScrapbookPaperStyle;
  globalShadow?: boolean;
}

export interface LayoutTemplate {
  id: TemplateId;
  name: string;
  tagline: string;
  accentSymbol: string;
  previewSwatch: string;
  settings: Omit<LayoutCustomization, "activeTemplateId">;
  /** Optional freeform slot arrangement for scrapbook/collage templates */
  freeformSlots?: readonly Omit<FreeformSlotSpec, "id">[];
}

export interface SavedLayoutArrangement {
  id: string;
  name: string;
  savedAt: number;
  customization: LayoutCustomization;
  slotPhotoIds: (string | null)[];
  freeformSlots: FreeformSlotSpec[];
}

export interface ColorSwatchOption {
  name: string;
  value: string;
}

export interface ComputedSlotRect {
  index: number;
  id?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  cornerRadius: number;
  rotationRad?: number;
  frameStyle?: SlotFrameStyle;
  shadowEnabled?: boolean;
}

export interface ComputedCompositionGeometry {
  canvasWidth: number;
  canvasHeight: number;
  paddingLeft: number;
  paddingRight: number;
  paddingTop: number;
  paddingBottom: number;
  spacing: number;
  slots: ComputedSlotRect[];
  footerY: number;
  footerHeight: number;
}

export interface CropRect {
  sx: number;
  sy: number;
  sWidth: number;
  sHeight: number;
}

export const CUSTOM_CANVAS_LIMITS = {
  min: 400,
  max: 3600,
  defaultWidth: 1200,
  defaultHeight: 1600,
} as const;

export const FREEFORM_SLOT_LIMITS = {
  minPos: 0.05,
  maxPos: 0.95,
  minSize: 0.14,
  maxSize: 0.92,
} as const;
