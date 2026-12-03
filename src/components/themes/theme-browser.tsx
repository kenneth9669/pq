"use client";

import { useMemo, useState } from "react";
import { getBuiltinStickerById } from "@/lib/stickers/library";
import {
  THEME_CATEGORIES,
  THEME_PACKS,
  filterThemePacks,
  getThemeCategoryMeta,
} from "@/lib/themes/theme-packs";
import type { ApplyThemeOptions } from "@/lib/themes/theme-store";
import type { ThemeCategoryId, ThemePackDefinition } from "@/types/theme";

export interface ThemeBrowserProps {
  activeThemeId: string | null;
  canRevert: boolean;
  hasExistingOverlays: boolean;
  context?: "camera" | "editor";
  onApplyTheme: (themeId: string, options: ApplyThemeOptions) => void;
  onRevertTheme: () => void;
}

function ThemeMiniPreview({ theme }: { theme: ThemePackDefinition }) {
  const firstSticker = theme.stickers[0]
    ? getBuiltinStickerById(theme.stickers[0].stickerId)
    : undefined;

  const slotCount =
    theme.recommendedLayoutId === "single"
      ? 1
      : theme.recommendedLayoutId === "two-photo"
        ? 2
        : theme.recommendedLayoutId === "three-strip"
          ? 3
          : theme.recommendedLayoutId === "six-collage"
            ? 6
            : 4;

  const gridCols =
    theme.recommendedLayoutId === "four-grid" ||
    theme.recommendedLayoutId === "six-collage" ||
    (theme.recommendedLayoutId === "two-photo" &&
      theme.recommendedOrientation === "horizontal")
      ? "grid-cols-2"
      : "grid-cols-1";

  return (
    <div
      aria-hidden="true"
      className="relative flex h-24 w-20 shrink-0 flex-col items-center justify-between overflow-hidden rounded-xl border p-1.5 shadow-xs"
      style={{
        backgroundColor: theme.backgroundColor,
        borderColor: theme.borderEnabled ? theme.borderColor : "#e6d8de",
      }}
    >
      <div className={`grid w-full flex-1 gap-1 ${gridCols}`}>
        {Array.from({ length: Math.min(4, slotCount) }).map((_, idx) => (
          <div
            key={idx}
            className="h-full w-full"
            style={{
              backgroundColor: theme.previewPalette.accent,
              opacity: 0.28 + (idx % 2) * 0.14,
              borderRadius: `${Math.min(8, Math.round(theme.cornerRadius / 4))}px`,
              border: theme.borderEnabled
                ? `1px solid ${theme.borderColor}`
                : undefined,
            }}
          />
        ))}
      </div>

      {firstSticker ? (
        <span className="pointer-events-none absolute right-1 top-1 text-[11px] drop-shadow-xs">
          {firstSticker.kind === "emoji" ? firstSticker.emoji : "✦"}
        </span>
      ) : null}

      <span
        className="mt-1 truncate text-[8px] font-bold tracking-[0.14em]"
        style={{ color: theme.previewPalette.text }}
      >
        PRETTY
      </span>
    </div>
  );
}

export function ThemeBrowser({
  activeThemeId,
  canRevert,
  hasExistingOverlays,
  context = "editor",
  onApplyTheme,
  onRevertTheme,
}: ThemeBrowserProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    ThemeCategoryId | "all"
  >("all");
  const [query, setQuery] = useState("");
  const [applyFilterToPhotos, setApplyFilterToPhotos] = useState(true);
  const [pendingConfirmThemeId, setPendingConfirmThemeId] = useState<
    string | null
  >(null);

  const filteredThemes = useMemo(
    () => filterThemePacks({ category: selectedCategory, query }),
    [selectedCategory, query]
  );

  const handleRequestApply = (themeId: string) => {
    if (hasExistingOverlays && context === "editor") {
      setPendingConfirmThemeId((prev) => (prev === themeId ? null : themeId));
      return;
    }
    setPendingConfirmThemeId(null);
    onApplyTheme(themeId, {
      contentMode: "merge",
      applyLayout: true,
      applyFilterToPhotos,
      preserveCustomToneAdjustments: true,
    });
  };

  return (
    <section
      aria-label="Theme packs browser"
      className="space-y-4 rounded-3xl border border-[#f2d6e0] bg-white/90 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      {/* Header + Revert */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl text-[#654c55]">
            Theme Packs ({THEME_PACKS.length})
          </h2>
          <p className="text-xs text-[#9c7b87]">
            Complete cohesive looks — customize freely after applying
          </p>
        </div>

        {canRevert ? (
          <button
            type="button"
            onClick={() => {
              setPendingConfirmThemeId(null);
              onRevertTheme();
            }}
            className="rounded-full border border-[#e6c3d0] bg-[#fff5f8] px-3.5 py-1.5 text-xs font-medium text-[#7c5664] transition hover:border-[#d58ba5] hover:bg-[#fceaf1]"
          >
            ↶ Revert Theme
          </button>
        ) : null}
      </div>

      {/* Search & Filter Toggle */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search themes</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search themes (e.g. y2k, film, editorial, chaos, coquette)..."
            className="w-full rounded-full border border-[#edd5df] bg-[#fffafb] px-4 py-2 text-xs text-[#5d434d] placeholder:text-[#b2919d] focus:border-[#d58ba5] focus:outline-none"
          />
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#f0dce4] bg-[#fff9fb] px-3 py-1.5 text-[11px] font-medium text-[#6e515c]">
          <input
            type="checkbox"
            checked={applyFilterToPhotos}
            onChange={(e) => setApplyFilterToPhotos(e.target.checked)}
            className="accent-[#d58ba5]"
          />
          Apply theme filter
        </label>
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Theme categories"
        className="flex flex-wrap gap-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === "all"}
          onClick={() => setSelectedCategory("all")}
          className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
            selectedCategory === "all"
              ? "border-[#d58ba5] bg-[#d58ba5] text-white"
              : "border-[#eed8e1] bg-[#fff8fa] text-[#7a5d67] hover:border-[#dfb8c8]"
          }`}
        >
          All Themes ({THEME_PACKS.length})
        </button>

        {THEME_CATEGORIES.map((cat) => {
          const selected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                selected
                  ? "border-[#d58ba5] bg-[#d58ba5] text-white"
                  : "border-[#eed8e1] bg-[#fff8fa] text-[#7a5d67] hover:border-[#dfb8c8]"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Theme Grid */}
      {filteredThemes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#ebd2dc] bg-[#fff9fb] p-6 text-center text-xs text-[#947681]">
          No themes match &ldquo;{query}&rdquo;. Try another keyword or reset the
          category filter.
        </div>
      ) : (
        <div className="grid max-h-[34rem] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          {filteredThemes.map((theme) => {
            const isApplied = activeThemeId === theme.id;
            const catMeta = getThemeCategoryMeta(theme.category);
            const showConfirm = pendingConfirmThemeId === theme.id;

            return (
              <article
                key={theme.id}
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-3.5 transition ${
                  isApplied
                    ? "border-[#c77d99] bg-[#fff2f7] ring-2 ring-[#f3cddc]"
                    : "border-[#f0d6e0] bg-[#fffafb] hover:border-[#e2b5c7]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <ThemeMiniPreview theme={theme} />

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <h3 className="text-sm font-semibold text-[#5c434c]">
                        {theme.name}
                      </h3>
                      {isApplied ? (
                        <span className="rounded-full bg-[#d58ba5] px-2 py-0.5 text-[10px] font-semibold text-white">
                          Applied
                        </span>
                      ) : null}
                    </div>

                    {catMeta ? (
                      <span
                        className="inline-block rounded-full px-2 py-0.5 text-[10px] font-medium"
                        style={{
                          backgroundColor: catMeta.accentBg,
                          color: catMeta.accentText,
                        }}
                      >
                        {catMeta.label}
                      </span>
                    ) : null}

                    <p className="line-clamp-2 text-[11px] leading-relaxed text-[#846772]">
                      {theme.description}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-0.5 text-[10px] text-[#9b7b87]">
                      <span className="rounded-full bg-white px-2 py-0.5 border border-[#f0dce4]">
                        {theme.filterPreset}
                      </span>
                      {theme.recommendedAspectRatio !== "original" ? (
                        <span className="rounded-full bg-white px-2 py-0.5 border border-[#f0dce4]">
                          {theme.recommendedAspectRatio}
                        </span>
                      ) : null}
                      {theme.recommendedEffect ? (
                        <span className="rounded-full bg-white px-2 py-0.5 border border-[#f0dce4]">
                          FX: {theme.recommendedEffect.effectId}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                {showConfirm ? (
                  <div className="space-y-2 rounded-xl border border-[#ebd0db] bg-white p-2.5 text-[11px] text-[#6d4f5a]">
                    <p className="font-medium">
                      Keep your existing stickers &amp; text or replace them?
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPendingConfirmThemeId(null);
                          onApplyTheme(theme.id, {
                            contentMode: "merge",
                            applyLayout: true,
                            applyFilterToPhotos,
                            preserveCustomToneAdjustments: true,
                          });
                        }}
                        className="flex-1 rounded-full bg-[#d58ba5] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#c77d99]"
                      >
                        Merge &amp; Apply
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPendingConfirmThemeId(null);
                          onApplyTheme(theme.id, {
                            contentMode: "replace",
                            applyLayout: true,
                            applyFilterToPhotos,
                            preserveCustomToneAdjustments: true,
                          });
                        }}
                        className="flex-1 rounded-full border border-[#e3bfcd] bg-[#fff5f8] px-3 py-1.5 text-[11px] font-semibold text-[#7a5261] transition hover:bg-[#fceaf1]"
                      >
                        Replace Overlays
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRequestApply(theme.id)}
                    className={`w-full rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                      isApplied
                        ? "border border-[#d58ba5] bg-white text-[#b86785] hover:bg-[#fff5f8]"
                        : "bg-[#d994ad] text-white shadow-xs hover:bg-[#c97e9a]"
                    }`}
                  >
                    {isApplied ? "Re-apply Theme" : "Apply Theme"}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
