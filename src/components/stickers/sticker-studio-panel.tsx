"use client";

import { useMemo, useRef, useState } from "react";
import {
  BUILTIN_STICKER_LIBRARY,
  STICKER_CATEGORIES,
  getStickerCategoryMeta,
} from "@/lib/stickers/library";
import { resolveCatalogStickerItem } from "@/lib/stickers/geometry";
import { processCustomPngStickerUpload } from "@/lib/stickers/upload-validator";
import {
  addStickerToScope,
  beginStickerInteraction,
  clearStickersInScope,
  commitStickerInteraction,
  deletePlacedSticker,
  duplicatePlacedSticker,
  registerUploadedStickerAsset,
  removeUploadedStickerAsset,
  reorderPlacedSticker,
  selectPlacedSticker,
  updatePlacedSticker,
} from "@/lib/sticker-store";
import type { CapturedPhoto } from "@/types/photo-booth";
import {
  STICKER_ROTATION_LIMITS,
  STICKER_SCALE_LIMITS,
  type CatalogStickerItem,
  type PlacedSticker,
  type StickerCategoryId,
  type StickerTargetScope,
  type UploadedStickerAsset,
} from "@/types/stickers";

export interface StickerStudioPanelProps {
  scope: StickerTargetScope;
  availablePhotos: readonly CapturedPhoto[];
  placedStickers: readonly PlacedSticker[];
  selectedStickerId: string | null;
  uploadedAssets: readonly UploadedStickerAsset[];
  recentStickerIds: readonly string[];
  canUndo: boolean;
  canRedo: boolean;
  onChangeScope: (scope: StickerTargetScope) => void;
  onUndo: () => void;
  onRedo: () => void;
}

function StickerThumb({ item }: { item: CatalogStickerItem }) {
  if (item.kind === "emoji" && item.emoji) {
    return (
      <span className="text-2xl leading-none select-none" aria-hidden="true">
        {item.emoji}
      </span>
    );
  }
  if (item.imageSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.imageSrc}
        alt={item.name}
        className="h-9 w-9 object-contain select-none"
      />
    );
  }
  return null;
}

export function StickerStudioPanel({
  scope,
  availablePhotos,
  placedStickers,
  selectedStickerId,
  uploadedAssets,
  recentStickerIds,
  canUndo,
  canRedo,
  onChangeScope,
  onUndo,
  onRedo,
}: StickerStudioPanelProps) {
  const [activeCategory, setActiveCategory] =
    useState<StickerCategoryId>("emojis");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedSticker =
    selectedStickerId !== null
      ? (placedStickers.find((s) => s.id === selectedStickerId) ?? null)
      : null;

  const selectedCatalogItem = selectedSticker
    ? resolveCatalogStickerItem(selectedSticker.stickerId, uploadedAssets)
    : null;

  const selectedIndex = selectedSticker
    ? placedStickers.findIndex((s) => s.id === selectedSticker.id)
    : -1;

  const categoryMeta = getStickerCategoryMeta(activeCategory);

  const customCatalogItems: CatalogStickerItem[] = useMemo(
    () =>
      uploadedAssets.map((asset) => ({
        id: asset.id,
        name: asset.name,
        category: "custom",
        kind: "uploaded-png",
        imageSrc: asset.objectUrl,
        aspectRatio:
          asset.width > 0 && asset.height > 0
            ? asset.width / asset.height
            : 1,
        tags: ["custom", "upload", "png", asset.name.toLowerCase()],
      })),
    [uploadedAssets]
  );

  const recentCatalogItems = useMemo(() => {
    const items: CatalogStickerItem[] = [];
    for (const id of recentStickerIds) {
      const resolved = resolveCatalogStickerItem(id, uploadedAssets);
      if (resolved) {
        items.push(resolved);
      }
    }
    return items;
  }, [recentStickerIds, uploadedAssets]);

  const visibleStickers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const allItems = [...customCatalogItems, ...BUILTIN_STICKER_LIBRARY];

    if (query.length > 0) {
      return allItems.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.tags.some((t) => t.includes(query))
      );
    }

    if (activeCategory === "custom") {
      return customCatalogItems;
    }
    return BUILTIN_STICKER_LIBRARY.filter(
      (item) => item.category === activeCategory
    );
  }, [activeCategory, customCatalogItems, searchQuery]);

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setIsUploading(true);

    try {
      for (const file of Array.from(files)) {
        const result = await processCustomPngStickerUpload(file);
        if (!result.ok) {
          setUploadError(result.error);
          break;
        }
        registerUploadedStickerAsset(result.asset);
        addStickerToScope(scope, result.asset.id);
        setActiveCategory("custom");
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <section
      aria-label="Sticker and decoration studio"
      className="space-y-4 rounded-3xl border border-[#f2d6e0] bg-white/85 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      {/* Studio Header + Undo/Redo */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl text-[#654c55]">Sticker Studio</h2>
          <p className="text-xs text-[#9c7b87]">
            Cute, goofy, Y2K, retro, dreamy &amp; editorial decorations
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Undo sticker change"
            title="Undo (Ctrl+Z)"
            className="rounded-full border border-[#edd0dc] bg-[#fff8fa] px-2.5 py-1 text-xs font-medium text-[#6f515c] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ↶
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            aria-label="Redo sticker change"
            title="Redo (Ctrl+Y)"
            className="rounded-full border border-[#edd0dc] bg-[#fff8fa] px-2.5 py-1 text-xs font-medium text-[#6f515c] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ↷
          </button>
          {placedStickers.length > 0 && (
            <button
              type="button"
              onClick={() => clearStickersInScope(scope)}
              className="rounded-full border border-[#edd0dc] bg-white px-2.5 py-1 text-[11px] font-medium text-[#9c6076] transition hover:bg-[#fdf0f4]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Placement Target Switcher: Overall Strip vs Individual Shot */}
      <div className="rounded-2xl border border-[#f2dbe4] bg-[#fff9fb] p-3">
        <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#a78290]">
          Decorating Target
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={scope.kind === "composition"}
            onClick={() => onChangeScope({ kind: "composition" })}
            className={`min-h-8 rounded-full border px-3 py-1 text-xs font-medium transition ${
              scope.kind === "composition"
                ? "border-[#d994ad] bg-[#d994ad] text-white shadow-2xs"
                : "border-[#edd0dc] bg-white text-[#755762] hover:bg-[#fcecf2]"
            }`}
          >
            Full Strip / Grid
          </button>

          {availablePhotos.map((photo, idx) => {
            const isTarget =
              scope.kind === "photo" && scope.photoId === photo.id;
            return (
              <button
                key={photo.id}
                type="button"
                aria-pressed={isTarget}
                onClick={() =>
                  onChangeScope({ kind: "photo", photoId: photo.id })
                }
                className={`min-h-8 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  isTarget
                    ? "border-[#d994ad] bg-[#d994ad] text-white shadow-2xs"
                    : "border-[#edd0dc] bg-white text-[#755762] hover:bg-[#fcecf2]"
                }`}
              >
                Shot {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Sticker Inspector */}
      {selectedSticker && selectedCatalogItem && (
        <div
          aria-label="Selected sticker controls"
          className="space-y-3 rounded-2xl border border-[#e7b5c8] bg-[#fef4f8] p-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white shadow-2xs">
                <StickerThumb item={selectedCatalogItem} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#654c55]">
                  {selectedCatalogItem.name}
                </p>
                <p className="text-[11px] text-[#9b7685]">
                  Layer {selectedIndex + 1} of {placedStickers.length}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => selectPlacedSticker(scope, null)}
              className="rounded-full border border-[#e8c6d4] bg-white px-2.5 py-1 text-[11px] font-medium text-[#7c5c68] hover:bg-[#fcecf2]"
            >
              Deselect
            </button>
          </div>

          {/* Size & Rotation Sliders */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="sticker-scale-range"
                  className="text-[11px] font-medium text-[#755762]"
                >
                  Size
                </label>
                <span className="text-[11px] font-semibold tabular-nums text-[#755762]">
                  {Math.round(selectedSticker.scale * 100)}%
                </span>
              </div>
              <input
                id="sticker-scale-range"
                type="range"
                min={STICKER_SCALE_LIMITS.min}
                max={STICKER_SCALE_LIMITS.max}
                step={STICKER_SCALE_LIMITS.step}
                value={selectedSticker.scale}
                onPointerDown={() => beginStickerInteraction(scope)}
                onPointerUp={() => commitStickerInteraction(scope)}
                onPointerCancel={() => commitStickerInteraction(scope)}
                onBlur={() => commitStickerInteraction(scope)}
                onChange={(e) =>
                  updatePlacedSticker(scope, selectedSticker.id, {
                    scale: Number(e.target.value),
                  })
                }
                className="h-2 w-full cursor-pointer accent-[#d994ad]"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="sticker-rotate-range"
                  className="text-[11px] font-medium text-[#755762]"
                >
                  Rotation
                </label>
                <span className="text-[11px] font-semibold tabular-nums text-[#755762]">
                  {Math.round(selectedSticker.rotation)}°
                </span>
              </div>
              <input
                id="sticker-rotate-range"
                type="range"
                min={STICKER_ROTATION_LIMITS.min}
                max={STICKER_ROTATION_LIMITS.max}
                step={STICKER_ROTATION_LIMITS.step}
                value={selectedSticker.rotation}
                onPointerDown={() => beginStickerInteraction(scope)}
                onPointerUp={() => commitStickerInteraction(scope)}
                onPointerCancel={() => commitStickerInteraction(scope)}
                onBlur={() => commitStickerInteraction(scope)}
                onChange={(e) =>
                  updatePlacedSticker(scope, selectedSticker.id, {
                    rotation: Number(e.target.value),
                  })
                }
                className="h-2 w-full cursor-pointer accent-[#d994ad]"
              />
            </div>
          </div>

          {/* Action Buttons: Layer Order, Flip, Duplicate, Delete */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={selectedIndex >= placedStickers.length - 1}
              onClick={() =>
                reorderPlacedSticker(scope, selectedSticker.id, "forward")
              }
              className="rounded-full border border-[#e6c4d2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#6f515c] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Bring Forward
            </button>
            <button
              type="button"
              disabled={selectedIndex <= 0}
              onClick={() =>
                reorderPlacedSticker(scope, selectedSticker.id, "backward")
              }
              className="rounded-full border border-[#e6c4d2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#6f515c] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send Backward
            </button>
            <button
              type="button"
              aria-pressed={selectedSticker.flipX}
              onClick={() =>
                updatePlacedSticker(scope, selectedSticker.id, {
                  flipX: !selectedSticker.flipX,
                })
              }
              className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                selectedSticker.flipX
                  ? "border-[#d994ad] bg-[#d994ad] text-white"
                  : "border-[#e6c4d2] bg-white text-[#6f515c] hover:bg-[#fcecf2]"
              }`}
            >
              Flip
            </button>
            <button
              type="button"
              onClick={() =>
                duplicatePlacedSticker(scope, selectedSticker.id)
              }
              className="rounded-full border border-[#e6c4d2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#6f515c] transition hover:bg-[#fcecf2]"
            >
              Duplicate
            </button>
            <button
              type="button"
              onClick={() => deletePlacedSticker(scope, selectedSticker.id)}
              className="ml-auto rounded-full border border-[#eab7c9] bg-white px-2.5 py-1 text-[11px] font-medium text-[#b5456d] transition hover:bg-[#ffeef4]"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Search + Custom PNG Upload */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[160px] flex-1">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stickers (e.g. chrome, goofy, cat...)"
            aria-label="Search stickers"
            className="min-h-9 w-full rounded-full border border-[#edd0dc] bg-[#fff9fb] px-4 py-1.5 text-xs text-[#654c55] placeholder-[#b2919e] outline-none transition focus:border-[#d994ad] focus:ring-2 focus:ring-[#f4d4e0]"
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".png,image/png"
          multiple
          onChange={(e) => {
            void handleUploadFiles(e.target.files);
          }}
          className="hidden"
          aria-label="Upload transparent PNG sticker"
        />
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="min-h-9 shrink-0 rounded-full bg-[#d994ad] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#c77d99] disabled:opacity-60"
        >
          {isUploading ? "Uploading..." : "+ Upload PNG"}
        </button>
      </div>

      {uploadError && (
        <p
          role="alert"
          className="rounded-2xl border border-[#eab7c9] bg-[#fff1f6] px-3.5 py-2 text-xs text-[#9f3f62]"
        >
          {uploadError}
        </p>
      )}

      {/* Recently Used Tray */}
      {recentCatalogItems.length > 0 && searchQuery.trim().length === 0 && (
        <div>
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#a78290]">
            Recently Used
          </span>
          <div className="flex flex-wrap gap-1.5">
            {recentCatalogItems.map((item) => (
              <button
                key={`recent-${item.id}`}
                type="button"
                title={`Add ${item.name}`}
                aria-label={`Add recent sticker ${item.name}`}
                onClick={() => addStickerToScope(scope, item.id)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#edd2dd] bg-[#fffafb] transition hover:scale-105 hover:border-[#d994ad] hover:bg-[#fef1f6]"
              >
                <StickerThumb item={item} />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Category Pills */}
      {searchQuery.trim().length === 0 && (
        <div className="space-y-2">
          <div
            role="tablist"
            aria-label="Sticker categories"
            className="flex flex-wrap gap-1.5"
          >
            {STICKER_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.id)}
                  style={
                    active
                      ? {
                          backgroundColor: cat.accentBg,
                          color: cat.accentText,
                          borderColor: cat.accentText,
                        }
                      : undefined
                  }
                  className={`inline-flex min-h-8 items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "shadow-2xs"
                      : "border-[#eed3de] bg-[#fffafb] text-[#755762] hover:bg-[#fcecf2]"
                  }`}
                >
                  <span aria-hidden="true">{cat.icon}</span>
                  <span>{cat.shortLabel}</span>
                  {cat.id === "custom" && customCatalogItems.length > 0 && (
                    <span className="ml-0.5 rounded-full bg-white/80 px-1.5 text-[10px] font-semibold">
                      {customCatalogItems.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#9b7a86]">{categoryMeta.vibe}</p>
        </div>
      )}

      {/* Sticker Grid */}
      {visibleStickers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e7c5d3] bg-[#fff9fb] p-6 text-center">
          <p className="text-xs font-medium text-[#7b5865]">
            {activeCategory === "custom" && searchQuery.trim().length === 0
              ? "No custom PNG stickers uploaded yet."
              : "No stickers matched your search."}
          </p>
          {activeCategory === "custom" && searchQuery.trim().length === 0 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-full border border-[#d994ad] bg-white px-4 py-1.5 text-xs font-medium text-[#7b5060] hover:bg-[#fcecf2]"
            >
              Choose a transparent PNG
            </button>
          )}
        </div>
      ) : (
        <div className="grid max-h-64 grid-cols-4 gap-2 overflow-y-auto pr-1 sm:grid-cols-5 lg:grid-cols-4">
          {visibleStickers.map((item) => (
            <div
              key={item.id}
              className="group relative flex flex-col items-center rounded-2xl border border-[#f0d6e0] bg-[#fffafb] p-2 transition hover:border-[#d994ad] hover:bg-[#fef2f6]"
            >
              <button
                type="button"
                onClick={() => addStickerToScope(scope, item.id)}
                title={`Add ${item.name}`}
                aria-label={`Add ${item.name} sticker`}
                className="flex h-12 w-full items-center justify-center"
              >
                <StickerThumb item={item} />
              </button>
              <span className="mt-1 w-full truncate text-center text-[10px] font-medium text-[#8b6b77]">
                {item.name}
              </span>

              {item.kind === "uploaded-png" && (
                <button
                  type="button"
                  onClick={() => removeUploadedStickerAsset(item.id)}
                  aria-label={`Remove uploaded sticker ${item.name}`}
                  title="Remove uploaded sticker"
                  className="absolute -right-1 -top-1 hidden h-5 w-5 items-center justify-center rounded-full border border-[#eab7c9] bg-white text-[10px] font-bold text-[#b8466e] shadow-xs group-hover:flex"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
