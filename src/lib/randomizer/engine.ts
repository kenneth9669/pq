import { isDarkBackground } from "@/lib/layout-engine/decorations";
import { getLayoutDefinition } from "@/lib/layout-engine/definitions";
import { BUILTIN_STICKER_LIBRARY } from "@/lib/stickers/library";
import { TEXT_PRESETS } from "@/lib/text/presets";
import { THEME_PACKS, getThemePackById } from "@/lib/themes/theme-packs";
import {
  CANVAS_ASPECT_PRESETS,
  LAYOUT_IDS,
  LAYOUT_ORIENTATIONS,
  SCRAPBOOK_PAPER_STYLES,
  SLOT_FRAME_STYLES,
  TEMPLATE_IDS,
  type CanvasAspectPreset,
  type DecorationStyle,
  type LayoutId,
  type LayoutOrientation,
  type ScrapbookPaperStyle,
  type SlotFrameStyle,
} from "@/types/layout";
import type { FilterPresetId } from "@/types/photo-edit";
import { FILTER_PRESET_IDS } from "@/types/photo-edit";
import type {
  QuickCreateDirectionId,
  QuickCreateDirectionMeta,
} from "@/types/randomizer";
import type { TextPresetId } from "@/types/text";
import type { ThemePackDefinition } from "@/types/theme";

/**
 * Mulberry32 deterministic PRNG so tests can pass a fixed seed while UI calls
 * use fresh entropy.
 */
export function createSeededRng(seed?: number): () => number {
  let t =
    seed !== undefined
      ? seed >>> 0
      : ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickRandomItem<T>(
  items: readonly T[],
  rng: () => number,
  exclude?: T
): T {
  if (items.length === 0) {
    throw new Error("Cannot pick from empty array");
  }
  if (items.length === 1) {
    return items[0];
  }
  const pool =
    exclude !== undefined
      ? items.filter((item) => item !== exclude)
      : items;
  const source = pool.length > 0 ? pool : items;
  const idx = Math.floor(rng() * source.length);
  return source[Math.min(source.length - 1, Math.max(0, idx))];
}

export const QUICK_CREATE_DIRECTIONS: readonly QuickCreateDirectionMeta[] = [
  {
    id: "surprise",
    label: "Surprise Me",
    tagline: "Unexpected cohesive mix across all styles",
    accentBg: "#ffe8f2",
    accentText: "#8f3f65",
    themeIds: THEME_PACKS.map((t) => t.id),
  },
  {
    id: "cute",
    label: "Cute",
    tagline: "Bows, hearts, pastel blush & sweet charms",
    accentBg: "#fde6ef",
    accentText: "#934c69",
    themeIds: ["coquette", "kawaii", "sweet-memories", "floral-diary"],
  },
  {
    id: "dreamy",
    label: "Dreamy",
    tagline: "Clouds, soft pastel glow & airy light",
    accentBg: "#e6f0ff",
    accentText: "#3b5f8c",
    themeIds: ["soft-pastel", "dreamy-clouds", "floral-diary", "coquette"],
  },
  {
    id: "y2k",
    label: "Y2K",
    tagline: "Chrome stars, digicam vibes & cyber pop",
    accentBg: "#e0e7ff",
    accentText: "#284185",
    themeIds: ["y2k", "cyber-chrome", "digital-diary", "internet-nostalgia", "glitchcore", "pixel-pop"],
  },
  {
    id: "retro",
    label: "Retro",
    tagline: "90s memories, Polaroid walls & vintage zines",
    accentBg: "#f9ead8",
    accentText: "#6f4f37",
    themeIds: ["90s-memories", "polaroid-diary", "retro-magazine", "old-photo-album"],
  },
  {
    id: "analog",
    label: "Analog",
    tagline: "35mm film strips, contact sheets & disposable flash",
    accentBg: "#efe5dc",
    accentText: "#4f3a2f",
    themeIds: ["vintage-film", "disposable-camera", "modern-archive", "polaroid-diary"],
  },
  {
    id: "funny",
    label: "Funny",
    tagline: "Meme captions, googly eyes & playful laughs",
    accentBg: "#ffedd5",
    accentText: "#9a3412",
    themeIds: ["meme-energy", "goofy-memories", "chaos-collage"],
  },
  {
    id: "chaotic",
    label: "Chaotic",
    tagline: "Sticker bombs, loud neon & tilted collages",
    accentBg: "#fef08a",
    accentText: "#854d0e",
    themeIds: ["chaos-collage", "sticker-bomb", "color-explosion", "maximalist-scrapbook"],
  },
  {
    id: "editorial",
    label: "Editorial",
    tagline: "Magazine covers, cinema & monochrome noir",
    accentBg: "#e5e7eb",
    accentText: "#18181b",
    themeIds: ["magazine-cover", "street-editorial", "black-and-white", "cinematic", "modern-archive"],
  },
  {
    id: "minimalist",
    label: "Minimalist",
    tagline: "Gallery white grids & crisp typography",
    accentBg: "#f4f4f5",
    accentText: "#27272a",
    themeIds: ["minimalist", "black-and-white", "cinematic"],
  },
  {
    id: "scrapbook",
    label: "Scrapbook",
    tagline: "Craft paper, taped corners & keepsake collages",
    accentBg: "#f3e4d3",
    accentText: "#5c4028",
    themeIds: ["old-photo-album", "polaroid-diary", "floral-diary", "maximalist-scrapbook", "90s-memories"],
  },
] as const;

export function getQuickCreateDirection(
  id: QuickCreateDirectionId
): QuickCreateDirectionMeta {
  return (
    QUICK_CREATE_DIRECTIONS.find((d) => d.id === id) ??
    QUICK_CREATE_DIRECTIONS[0]
  );
}

/**
 * Picks a curated theme pack for the given Quick Create direction,
 * avoiding repeating the currently active theme when alternatives exist.
 */
export function selectThemeForDirection(
  direction: QuickCreateDirectionId,
  rng: () => number,
  currentThemeId?: string | null
): ThemePackDefinition {
  const meta = getQuickCreateDirection(direction);
  const candidates = meta.themeIds
    .map((id) => getThemePackById(id))
    .filter((t): t is ThemePackDefinition => Boolean(t));
  const pool = candidates.length > 0 ? candidates : THEME_PACKS;
  const exclude = currentThemeId
    ? pool.find((t) => t.id === currentThemeId)
    : undefined;
  return pickRandomItem(pool, rng, exclude);
}

/**
 * Returns layouts compatible with the current captured photo count so we
 * avoid empty/wasted slots where practical.
 */
export function getCompatibleLayoutsForPhotoCount(
  photoCount: number
): readonly LayoutId[] {
  if (photoCount <= 1) {
    return ["single"];
  }
  if (photoCount === 2) {
    return ["two-photo", "single"];
  }
  if (photoCount === 3) {
    return ["three-strip", "two-photo", "single"];
  }
  if (photoCount === 4) {
    return ["four-strip", "four-grid", "three-strip", "two-photo"];
  }
  if (photoCount === 5) {
    return ["four-grid", "four-strip", "three-strip"];
  }
  return ["six-collage", "four-grid", "four-strip", "three-strip"];
}

export function pickCompatibleLayout(
  photoCount: number,
  rng: () => number,
  currentLayoutId?: LayoutId
): { layoutId: LayoutId; orientation: LayoutOrientation; aspectPreset: CanvasAspectPreset } {
  const pool =
    photoCount > 0 ? getCompatibleLayoutsForPhotoCount(photoCount) : LAYOUT_IDS;
  const layoutId = pickRandomItem(pool, rng, currentLayoutId);
  const orientation = pickRandomItem(LAYOUT_ORIENTATIONS, rng);
  const validAspects = CANVAS_ASPECT_PRESETS.filter((a) => a !== "custom");
  const aspectPreset = pickRandomItem(validAspects, rng);
  const def = getLayoutDefinition(layoutId);
  void def;
  return { layoutId, orientation, aspectPreset };
}

export interface CuratedBackgroundPalette {
  backgroundColor: string;
  borderColor: string;
  paperTexture: ScrapbookPaperStyle;
}

const CURATED_BACKGROUNDS: readonly CuratedBackgroundPalette[] = [
  { backgroundColor: "#fae3ec", borderColor: "#ffffff", paperTexture: "solid" },
  { backgroundColor: "#fff8f8", borderColor: "#e6c3d0", paperTexture: "polka-pastel" },
  { backgroundColor: "#efe8ff", borderColor: "#ffffff", paperTexture: "starlight-grain" },
  { backgroundColor: "#e3f0ff", borderColor: "#ffffff", paperTexture: "grid-notebook" },
  { backgroundColor: "#f7eee4", borderColor: "#634850", paperTexture: "craft-paper" },
  { backgroundColor: "#fdf5f0", borderColor: "#d9c2b8", paperTexture: "gingham-soft" },
  { backgroundColor: "#d9d8ff", borderColor: "#ff4fb8", paperTexture: "retro-halftone" },
  { backgroundColor: "#fff3b0", borderColor: "#ff3b8d", paperTexture: "polka-pastel" },
  { backgroundColor: "#18181b", borderColor: "#f4efe6", paperTexture: "solid" },
  { backgroundColor: "#171619", borderColor: "#48444b", paperTexture: "solid" },
  { backgroundColor: "#181d29", borderColor: "#22d3ee", paperTexture: "starlight-grain" },
  { backgroundColor: "#fafafa", borderColor: "#d4d4d8", paperTexture: "solid" },
  { backgroundColor: "#e5e7eb", borderColor: "#18181b", paperTexture: "solid" },
  { backgroundColor: "#fce4d6", borderColor: "#ffffff", paperTexture: "craft-paper" },
] as const;

export function pickCuratedBackground(
  rng: () => number,
  currentBg?: string
): CuratedBackgroundPalette {
  const current = CURATED_BACKGROUNDS.find(
    (b) => b.backgroundColor.toLowerCase() === (currentBg ?? "").toLowerCase()
  );
  return pickRandomItem(CURATED_BACKGROUNDS, rng, current);
}

export function pickRandomFilterPreset(
  rng: () => number,
  currentPreset?: FilterPresetId
): FilterPresetId {
  // Exclude harsh color-invert from casual default shuffle unless user picks it,
  // or keep all presets except color-invert slightly weighted? Let's include all 27 tonal presets cleanly.
  const pool = FILTER_PRESET_IDS.filter((id) => id !== "color-invert");
  return pickRandomItem(pool, rng, currentPreset);
}

export function pickRandomFrameTreatment(
  rng: () => number,
  currentBorderWidth?: number
): {
  frameStyle: SlotFrameStyle;
  borderEnabled: boolean;
  borderWidth: number;
  cornerRadius: number;
  globalShadow: boolean;
} {
  const frameStyle = pickRandomItem(SLOT_FRAME_STYLES, rng);
  const borderWidth = pickRandomItem([2, 4, 6, 8, 10], rng, currentBorderWidth);
  const cornerRadius = pickRandomItem([0, 6, 14, 24, 34], rng);
  return {
    frameStyle,
    borderEnabled: true,
    borderWidth,
    cornerRadius,
    globalShadow: rng() > 0.35,
  };
}

export function pickRandomDecoration(
  rng: () => number,
  current?: DecorationStyle
): DecorationStyle {
  return pickRandomItem(TEMPLATE_IDS, rng, current as (typeof TEMPLATE_IDS)[number]);
}

const STICKER_CORNER_ANCHORS: readonly { x: number; y: number; rot: number }[] = [
  { x: 0.14, y: 0.09, rot: -10 },
  { x: 0.86, y: 0.11, rot: 10 },
  { x: 0.14, y: 0.86, rot: -8 },
  { x: 0.86, y: 0.86, rot: 12 },
];

export function pickCoherentStickers(
  rng: () => number
): { stickerId: string; x: number; y: number; scale: number; rotation: number }[] {
  const count = rng() > 0.45 ? 3 : 2;
  const chosenStickers: typeof BUILTIN_STICKER_LIBRARY[number][] = [];
  for (let i = 0; i < count; i += 1) {
    const candidate = pickRandomItem(BUILTIN_STICKER_LIBRARY, rng);
    if (!chosenStickers.some((s) => s.id === candidate.id)) {
      chosenStickers.push(candidate);
    }
  }
  return chosenStickers.map((item, idx) => {
    const anchor = STICKER_CORNER_ANCHORS[idx % STICKER_CORNER_ANCHORS.length];
    return {
      stickerId: item.id,
      x: anchor.x,
      y: anchor.y,
      scale: 0.85,
      rotation: anchor.rot,
    };
  });
}

const CURATED_CAPTIONS: readonly string[] = [
  "PRETTY ARCHIVE",
  "BEST DAY EVER ♡",
  "MAIN CHARACTER",
  "CORE MEMORY",
  "ARCHIVE · 2026",
  "NO THOUGHTS JUST VIBES",
  "GOLDEN HOUR",
  "SWEET MEMORIES",
  "FRAME BY FRAME",
];

export function pickReadableTypography(
  backgroundColor: string,
  rng: () => number,
  currentPresetId?: TextPresetId | null
): {
  presetId: TextPresetId;
  text: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  colorOverride: string;
} {
  const presetIds = TEXT_PRESETS.map((p) => p.id);
  const presetId = pickRandomItem(presetIds, rng, currentPresetId ?? undefined);
  const text = pickRandomItem(CURATED_CAPTIONS, rng);
  const darkBg = isDarkBackground(backgroundColor);
  const colorOverride = darkBg ? "#fff8fa" : "#27272a";
  const placeTop = rng() > 0.65;

  return {
    presetId,
    text,
    x: 0.5,
    y: placeTop ? 0.09 : 0.91,
    scale: 0.78,
    rotation: 0,
    colorOverride,
  };
}

export function getPaperStylePool(): readonly ScrapbookPaperStyle[] {
  return SCRAPBOOK_PAPER_STYLES;
}
