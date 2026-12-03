import type {
  ColorSwatchOption,
  LayoutDefinition,
  LayoutId,
} from "@/types/layout";

export const SPACING_LIMITS = {
  min: 0,
  max: 64,
  step: 2,
  default: 26,
} as const;

export const BORDER_WIDTH_LIMITS = {
  min: 2,
  max: 20,
  step: 1,
  default: 8,
} as const;

export const CORNER_RADIUS_LIMITS = {
  min: 0,
  max: 64,
  step: 2,
  default: 24,
} as const;

export const BACKGROUND_COLOR_SWATCHES: readonly ColorSwatchOption[] = [
  { name: "Blush Pink", value: "#fae3ec" },
  { name: "Baby Pink", value: "#ffdbe9" },
  { name: "Warm Cream", value: "#fff8f8" },
  { name: "Vanilla Cream", value: "#f9f0e6" },
  { name: "Pure White", value: "#ffffff" },
  { name: "Petal Rose", value: "#f3c6d8" },
  { name: "Dusty Rose", value: "#d994ad" },
  { name: "Deep Mauve", value: "#8f5c70" },
] as const;

export const BORDER_COLOR_SWATCHES: readonly ColorSwatchOption[] = [
  { name: "Pure White", value: "#ffffff" },
  { name: "Warm Cream", value: "#fff8f8" },
  { name: "Soft Blush", value: "#f4cedc" },
  { name: "Dusty Rose", value: "#d994ad" },
  { name: "Rose Taupe", value: "#7b5463" },
  { name: "Espresso", value: "#4d3941" },
] as const;

export const LAYOUT_DEFINITIONS: readonly LayoutDefinition[] = [
  {
    id: "single",
    name: "Single Photo",
    shortName: "1 Shot",
    description: "Classic solo portrait or landscape keepsake frame.",
    slotCount: 1,
    orientations: {
      vertical: {
        canvasWidth: 1200,
        canvasHeight: 1560,
        columns: 1,
        rows: 1,
        basePaddingX: 84,
        basePaddingTop: 84,
        basePaddingBottom: 156,
      },
      horizontal: {
        canvasWidth: 1560,
        canvasHeight: 1200,
        columns: 1,
        rows: 1,
        basePaddingX: 84,
        basePaddingTop: 84,
        basePaddingBottom: 140,
      },
    },
  },
  {
    id: "two-photo",
    name: "Two-Photo Duo",
    shortName: "2 Shots",
    description: "Sweet paired duo stacked vertically or side by side.",
    slotCount: 2,
    orientations: {
      vertical: {
        canvasWidth: 1120,
        canvasHeight: 1680,
        columns: 1,
        rows: 2,
        basePaddingX: 76,
        basePaddingTop: 76,
        basePaddingBottom: 144,
      },
      horizontal: {
        canvasWidth: 1720,
        canvasHeight: 1080,
        columns: 2,
        rows: 1,
        basePaddingX: 76,
        basePaddingTop: 76,
        basePaddingBottom: 136,
      },
    },
  },
  {
    id: "three-strip",
    name: "Three-Photo Strip",
    shortName: "3 Strip",
    description: "Iconic three-frame booth strip in vertical or horizontal cut.",
    slotCount: 3,
    orientations: {
      vertical: {
        canvasWidth: 880,
        canvasHeight: 2160,
        columns: 1,
        rows: 3,
        basePaddingX: 64,
        basePaddingTop: 72,
        basePaddingBottom: 152,
      },
      horizontal: {
        canvasWidth: 2160,
        canvasHeight: 880,
        columns: 3,
        rows: 1,
        basePaddingX: 72,
        basePaddingTop: 64,
        basePaddingBottom: 128,
      },
    },
  },
  {
    id: "four-strip",
    name: "Four-Photo Strip",
    shortName: "4 Strip",
    description: "Signature four-shot booth strip with classic print margins.",
    slotCount: 4,
    orientations: {
      vertical: {
        canvasWidth: 840,
        canvasHeight: 2560,
        columns: 1,
        rows: 4,
        basePaddingX: 60,
        basePaddingTop: 68,
        basePaddingBottom: 156,
      },
      horizontal: {
        canvasWidth: 2560,
        canvasHeight: 840,
        columns: 4,
        rows: 1,
        basePaddingX: 68,
        basePaddingTop: 60,
        basePaddingBottom: 124,
      },
    },
  },
  {
    id: "four-grid",
    name: "Four-Photo Grid (2×2)",
    shortName: "2×2 Grid",
    description: "Balanced 2×2 postcard print with four equal frames.",
    slotCount: 4,
    orientations: {
      vertical: {
        canvasWidth: 1360,
        canvasHeight: 1780,
        columns: 2,
        rows: 2,
        basePaddingX: 72,
        basePaddingTop: 76,
        basePaddingBottom: 152,
      },
      horizontal: {
        canvasWidth: 1780,
        canvasHeight: 1360,
        columns: 2,
        rows: 2,
        basePaddingX: 76,
        basePaddingTop: 72,
        basePaddingBottom: 140,
      },
    },
  },
  {
    id: "six-collage",
    name: "Six-Photo Collage",
    shortName: "6 Collage",
    description: "Full six-frame story collage (2×3 portrait or 3×2 landscape).",
    slotCount: 6,
    orientations: {
      vertical: {
        canvasWidth: 1400,
        canvasHeight: 2060,
        columns: 2,
        rows: 3,
        basePaddingX: 72,
        basePaddingTop: 76,
        basePaddingBottom: 154,
      },
      horizontal: {
        canvasWidth: 2060,
        canvasHeight: 1400,
        columns: 3,
        rows: 2,
        basePaddingX: 76,
        basePaddingTop: 72,
        basePaddingBottom: 142,
      },
    },
  },
] as const;

const LAYOUT_BY_ID: Record<LayoutId, LayoutDefinition> =
  LAYOUT_DEFINITIONS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<LayoutId, LayoutDefinition>
  );

export function getLayoutDefinition(layoutId: LayoutId): LayoutDefinition {
  return LAYOUT_BY_ID[layoutId];
}

export function selectBestInitialLayoutForCount(count: number): LayoutId {
  if (count <= 1) return "single";
  if (count === 2) return "two-photo";
  if (count === 3) return "three-strip";
  if (count === 4 || count === 5) return "four-strip";
  return "six-collage";
}
