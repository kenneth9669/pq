import type { ThemeRevertSnapshot } from "@/lib/themes/theme-store";

export const RANDOMIZER_LOCK_KEYS = [
  "theme",
  "layout",
  "filter",
  "background",
  "stickers",
  "typography",
  "frames",
  "decorations",
] as const;

export type RandomizerLockKey = (typeof RANDOMIZER_LOCK_KEYS)[number];

export type RandomizerLocks = Record<RandomizerLockKey, boolean>;

export const QUICK_CREATE_DIRECTION_IDS = [
  "surprise",
  "cute",
  "dreamy",
  "y2k",
  "retro",
  "analog",
  "funny",
  "chaotic",
  "editorial",
  "minimalist",
  "scrapbook",
] as const;

export type QuickCreateDirectionId =
  (typeof QUICK_CREATE_DIRECTION_IDS)[number];

export interface QuickCreateDirectionMeta {
  id: QuickCreateDirectionId;
  label: string;
  tagline: string;
  accentBg: string;
  accentText: string;
  themeIds: readonly string[];
}

export interface RandomizerHistoryEntry {
  id: string;
  label: string;
  createdAt: number;
  themeId: string | null;
  snapshot: ThemeRevertSnapshot;
}
