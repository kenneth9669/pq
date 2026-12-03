import type {
  TextFontFamilyId,
  TextFontOption,
  TextLayerStyle,
  TextPresetDefinition,
  TextPresetId,
} from "@/types/text";

export const TEXT_FONT_OPTIONS: readonly TextFontOption[] = [
  {
    id: "editorial-serif",
    label: "Editorial Serif",
    cssVar: "--font-pretty-serif",
    canvasFamily: '"Playfair Display", Georgia, Cambria, "Times New Roman", serif',
    sample: "Pretty",
  },
  {
    id: "modern-sans",
    label: "Modern Sans",
    cssVar: "--font-geist-sans",
    canvasFamily: 'Geist, "Helvetica Neue", Arial, sans-serif',
    sample: "STUDIO",
  },
  {
    id: "handwritten",
    label: "Handwritten",
    cssVar: "--font-pretty-handwritten",
    canvasFamily: 'Caveat, "Comic Sans MS", cursive',
    sample: "xoxo",
  },
  {
    id: "retro-mono",
    label: "Retro Mono",
    cssVar: "--font-pretty-retro",
    canvasFamily: '"Courier Prime", "Courier New", monospace',
    sample: "1998",
  },
  {
    id: "y2k-display",
    label: "Y2K Display",
    cssVar: "--font-pretty-y2k",
    canvasFamily: '"Space Grotesk", Arial, sans-serif',
    sample: "CYBER",
  },
  {
    id: "meme-impact",
    label: "Meme Impact",
    cssVar: "--font-pretty-impact",
    canvasFamily: 'Anton, Impact, "Arial Black", sans-serif',
    sample: "REAL",
  },
] as const;

export const TEXT_COLOR_SWATCHES: readonly { name: string; value: string }[] = [
  { name: "Pure White", value: "#ffffff" },
  { name: "Ink Black", value: "#18181b" },
  { name: "Rose Taupe", value: "#654c55" },
  { name: "Dusty Rose", value: "#d994ad" },
  { name: "Hot Pink", value: "#f43f8e" },
  { name: "Retro Amber", value: "#ff9f1c" },
  { name: "Electric Cyan", value: "#22d3ee" },
  { name: "Soft Lilac", value: "#a78bfa" },
] as const;

export const DEFAULT_TEXT_STYLE: TextLayerStyle = {
  fontFamily: "editorial-serif",
  fontWeight: 600,
  italic: false,
  uppercase: false,
  fontSize: 48,
  color: "#654c55",
  align: "center",
  letterSpacing: 0,
  lineHeight: 1.2,
  opacity: 1,
  strokeEnabled: false,
  strokeColor: "#ffffff",
  strokeWidth: 4,
  shadowEnabled: false,
  shadowColor: "rgba(35, 20, 26, 0.35)",
  shadowBlur: 10,
  backgroundEnabled: false,
  backgroundColor: "#ffffff",
  backgroundPadding: 14,
  backgroundRadius: 16,
  curveMode: "none",
  curveAmount: 40,
};

export const TEXT_PRESETS: readonly TextPresetDefinition[] = [
  {
    id: "coquette-caption",
    name: "Coquette Caption",
    tagline: "Romantic italic serif with soft glow",
    defaultText: "sweetest memories ♡",
    badgeBg: "#fde6ef",
    badgeText: "#8a4763",
    style: {
      ...DEFAULT_TEXT_STYLE,
      fontFamily: "editorial-serif",
      fontWeight: 500,
      italic: true,
      uppercase: false,
      fontSize: 50,
      color: "#8f4d68",
      letterSpacing: 1,
      strokeEnabled: true,
      strokeColor: "#fff8fb",
      strokeWidth: 4,
      shadowEnabled: true,
      shadowColor: "rgba(181, 108, 136, 0.28)",
      shadowBlur: 12,
    },
  },
  {
    id: "y2k-title",
    name: "Y2K Title",
    tagline: "Arched cyber display with neon outline",
    defaultText: "MAIN CHARACTER",
    badgeBg: "#e4ecff",
    badgeText: "#284185",
    style: {
      ...DEFAULT_TEXT_STYLE,
      fontFamily: "y2k-display",
      fontWeight: 700,
      italic: false,
      uppercase: true,
      fontSize: 54,
      color: "#ffffff",
      letterSpacing: 3,
      strokeEnabled: true,
      strokeColor: "#5b6eff",
      strokeWidth: 8,
      shadowEnabled: true,
      shadowColor: "rgba(255, 62, 165, 0.65)",
      shadowBlur: 16,
      curveMode: "arch-up",
      curveAmount: 45,
    },
  },
  {
    id: "retro-timestamp",
    name: "Retro Timestamp",
    tagline: "Analog 90s camera date & film glow",
    defaultText: "'98  DEC 03",
    badgeBg: "#f6ebd9",
    badgeText: "#6a492b",
    style: {
      ...DEFAULT_TEXT_STYLE,
      fontFamily: "retro-mono",
      fontWeight: 700,
      italic: false,
      uppercase: true,
      fontSize: 38,
      color: "#ff8c24",
      letterSpacing: 3,
      shadowEnabled: true,
      shadowColor: "rgba(255, 92, 0, 0.55)",
      shadowBlur: 10,
      backgroundEnabled: true,
      backgroundColor: "#231a1c",
      backgroundPadding: 12,
      backgroundRadius: 8,
    },
  },
  {
    id: "meme-caption",
    name: "Meme Caption",
    tagline: "Bold impact block with crisp black outline",
    defaultText: "NO THOUGHTS JUST VIBES",
    badgeBg: "#ffe8d6",
    badgeText: "#8f3f19",
    style: {
      ...DEFAULT_TEXT_STYLE,
      fontFamily: "meme-impact",
      fontWeight: 400,
      italic: false,
      uppercase: true,
      fontSize: 58,
      color: "#ffffff",
      letterSpacing: 1,
      lineHeight: 1.05,
      strokeEnabled: true,
      strokeColor: "#141418",
      strokeWidth: 9,
      shadowEnabled: true,
      shadowColor: "rgba(0, 0, 0, 0.45)",
      shadowBlur: 6,
    },
  },
  {
    id: "magazine-headline",
    name: "Magazine Headline",
    tagline: "High-fashion editorial serif cover",
    defaultText: "THE PRETTY ISSUE",
    badgeBg: "#e8e8ec",
    badgeText: "#27272e",
    style: {
      ...DEFAULT_TEXT_STYLE,
      fontFamily: "editorial-serif",
      fontWeight: 700,
      italic: false,
      uppercase: true,
      fontSize: 56,
      color: "#18181b",
      letterSpacing: 4,
      lineHeight: 1.05,
      strokeEnabled: true,
      strokeColor: "#ffffff",
      strokeWidth: 4,
    },
  },
  {
    id: "minimal-label",
    name: "Minimal Label",
    tagline: "Clean gallery pill tag",
    defaultText: "STUDIO ARCHIVE · 01",
    badgeBg: "#f3f4f6",
    badgeText: "#374151",
    style: {
      ...DEFAULT_TEXT_STYLE,
      fontFamily: "modern-sans",
      fontWeight: 600,
      italic: false,
      uppercase: true,
      fontSize: 28,
      color: "#27272a",
      letterSpacing: 4,
      backgroundEnabled: true,
      backgroundColor: "#ffffff",
      backgroundPadding: 14,
      backgroundRadius: 999,
      shadowEnabled: true,
      shadowColor: "rgba(0, 0, 0, 0.12)",
      shadowBlur: 12,
    },
  },
  {
    id: "handwritten-note",
    name: "Handwritten Note",
    tagline: "Casual ink pen diary scribble",
    defaultText: "best day ever!",
    badgeBg: "#eee7ff",
    badgeText: "#533f85",
    style: {
      ...DEFAULT_TEXT_STYLE,
      fontFamily: "handwritten",
      fontWeight: 700,
      italic: false,
      uppercase: false,
      fontSize: 64,
      color: "#43385c",
      letterSpacing: 1,
      lineHeight: 1.05,
      strokeEnabled: true,
      strokeColor: "#ffffff",
      strokeWidth: 5,
    },
  },
  {
    id: "scrapbook-caption",
    name: "Scrapbook Caption",
    tagline: "Cut-out paper tape label",
    defaultText: "core memory ★",
    badgeBg: "#fff4d9",
    badgeText: "#7a581b",
    style: {
      ...DEFAULT_TEXT_STYLE,
      fontFamily: "retro-mono",
      fontWeight: 700,
      italic: false,
      uppercase: false,
      fontSize: 36,
      color: "#4a353d",
      letterSpacing: 1,
      backgroundEnabled: true,
      backgroundColor: "#fff8e7",
      backgroundPadding: 14,
      backgroundRadius: 6,
      shadowEnabled: true,
      shadowColor: "rgba(92, 65, 75, 0.22)",
      shadowBlur: 10,
    },
  },
] as const;

const FONT_BY_ID = new Map<TextFontFamilyId, TextFontOption>(
  TEXT_FONT_OPTIONS.map((f) => [f.id, f])
);

const PRESET_BY_ID = new Map<TextPresetId, TextPresetDefinition>(
  TEXT_PRESETS.map((p) => [p.id, p])
);

export function getTextFontOption(id: TextFontFamilyId): TextFontOption {
  return FONT_BY_ID.get(id) ?? TEXT_FONT_OPTIONS[0];
}

export function getTextPresetById(
  id: TextPresetId
): TextPresetDefinition | undefined {
  return PRESET_BY_ID.get(id);
}

/**
 * Resolves the actual computed font family name from `document.documentElement`
 * when running in the browser (so `next/font/google` hashed font names match
 * `ctx.font` reliably), falling back to the static family stack in SSR/tests.
 */
export function resolveCanvasFontFamily(fontId: TextFontFamilyId): string {
  const option = getTextFontOption(fontId);
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const varValue = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue(option.cssVar)
      .trim();
    if (varValue) {
      return `${varValue}, ${option.canvasFamily}`;
    }
  }
  return option.canvasFamily;
}
