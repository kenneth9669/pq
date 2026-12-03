import type { CameraEffectId } from "@/types/effects";
import type {
  CanvasAspectPreset,
  FreeformSlotSpec,
  LayoutId,
  LayoutOrientation,
  ScrapbookPaperStyle,
  SlotFrameStyle,
  TemplateId,
} from "@/types/layout";
import type { FilterPresetId } from "@/types/photo-edit";
import type { TextFontFamilyId, TextPresetId } from "@/types/text";

export const THEME_CATEGORY_IDS = [
  "cute-dreamy",
  "y2k-digital",
  "analog-retro",
  "fun-chaotic",
  "cool-editorial",
] as const;

export type ThemeCategoryId = (typeof THEME_CATEGORY_IDS)[number];

export interface ThemeCategoryMeta {
  id: ThemeCategoryId;
  label: string;
  description: string;
  accentBg: string;
  accentText: string;
}

export interface ThemeStickerPlacement {
  stickerId: string;
  /** Normalized X (0..1) */
  x: number;
  /** Normalized Y (0..1) */
  y: number;
  scale: number;
  rotation: number;
}

export interface ThemeTextPlacement {
  presetId: TextPresetId;
  text: string;
  /** Normalized X (0..1) */
  x: number;
  /** Normalized Y (0..1) */
  y: number;
  scale: number;
  rotation: number;
  colorOverride?: string;
}

export interface ThemePreviewPalette {
  bg: string;
  accent: string;
  frame: string;
  text: string;
}

export interface ThemePackDefinition {
  id: string;
  name: string;
  category: ThemeCategoryId;
  tagline: string;
  description: string;
  previewPalette: ThemePreviewPalette;
  /** Recommended base layout & orientation */
  recommendedLayoutId: LayoutId;
  recommendedOrientation: LayoutOrientation;
  recommendedAspectRatio: CanvasAspectPreset;
  /** Underlying template decoration style */
  templateId: TemplateId;
  /** Recommended photo filter preset */
  filterPreset: FilterPresetId;
  /** Optional live camera effect recommendation (not baked into static compositions) */
  recommendedEffect?: {
    effectId: CameraEffectId;
    intensity: number;
  };
  /** Background, paper texture & frame treatments */
  backgroundColor: string;
  paperTexture: ScrapbookPaperStyle;
  frameStyle: SlotFrameStyle;
  borderEnabled: boolean;
  borderWidth: number;
  borderColor: string;
  cornerRadius: number;
  spacing: number;
  globalShadow: boolean;
  /** Optional freeform playground arrangement when theme uses scrapbook/collage layout */
  freeformSlots?: readonly Omit<FreeformSlotSpec, "id">[];
  /** Default typography family pairing */
  typographyFont: TextFontFamilyId;
  /** Stickers & decorations added on theme apply */
  stickers: readonly ThemeStickerPlacement[];
  /** Typography overlays added on theme apply */
  textPresets: readonly ThemeTextPlacement[];
}
