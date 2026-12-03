"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useStickerImageCache } from "@/hooks/use-sticker-image-cache";
import {
  computeExportDimensions,
  renderExportToCanvas,
} from "@/lib/export/export-engine";
import { usePhotoEditStore } from "@/lib/photo-edit-store";
import { useStickerStore } from "@/lib/sticker-store";
import { useTextStore } from "@/lib/text-store";
import type { ExportSettings } from "@/types/export";
import type { FreeformSlotSpec, LayoutCustomization } from "@/types/layout";
import type { CapturedPhoto } from "@/types/photo-booth";
import type { PhotoEditState } from "@/types/photo-edit";
import type { PlacedSticker } from "@/types/stickers";
import type { PlacedTextLayer } from "@/types/text";

export interface ExportPreviewProps {
  layoutConfig: LayoutCustomization;
  freeformSlots?: readonly FreeformSlotSpec[];
  settings: ExportSettings;
  availablePhotos: readonly CapturedPhoto[];
  resolvedSlotPhotos: readonly (CapturedPhoto | null)[];
  filename: string;
}

const PREVIEW_MAX_EDGE = 960;
const EMPTY_STICKERS: readonly PlacedSticker[] = [];
const EMPTY_TEXT: readonly PlacedTextLayer[] = [];

export function ExportPreview({
  layoutConfig,
  freeformSlots,
  settings,
  availablePhotos,
  resolvedSlotPhotos,
  filename,
}: ExportPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const photoCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const pendingPhotosRef = useRef<Set<string>>(new Set());
  const [photoTick, setPhotoTick] = useState<number>(0);
  const [fontsTick, setFontsTick] = useState<number>(0);

  const { records: editRecords } = usePhotoEditStore();
  const { scopes: stickerScopes, uploadedAssets } = useStickerStore();
  const { scopes: textScopes } = useTextStore();

  const dimensions = useMemo(
    () => computeExportDimensions(layoutConfig, settings, freeformSlots),
    [freeformSlots, layoutConfig, settings]
  );

  const compositionStickers =
    stickerScopes.composition?.present ?? EMPTY_STICKERS;
  const compositionTextLayers =
    textScopes.composition?.present ?? EMPTY_TEXT;

  const allReferencedStickers = useMemo(() => {
    const list: PlacedSticker[] = [...compositionStickers];
    for (const photo of resolvedSlotPhotos) {
      if (!photo) continue;
      const pStickers = stickerScopes[`photo:${photo.id}`]?.present;
      if (pStickers?.length) list.push(...pStickers);
    }
    return list;
  }, [compositionStickers, resolvedSlotPhotos, stickerScopes]);

  const { decodedMapRef: stickerImageCacheRef, decodeRevision } =
    useStickerImageCache(allReferencedStickers, uploadedAssets);

  useEffect(() => {
    let active = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (active) setFontsTick((p) => p + 1);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const cache = photoCacheRef.current;
    const pending = pendingPhotosRef.current;

    for (const photo of availablePhotos) {
      if (cache.has(photo.id) || pending.has(photo.id)) continue;
      pending.add(photo.id);
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        pending.delete(photo.id);
        if (cancelled) return;
        cache.set(photo.id, img);
        setPhotoTick((p) => p + 1);
      };
      img.onerror = () => {
        pending.delete(photo.id);
        if (cancelled) return;
        setPhotoTick((p) => p + 1);
      };
      img.src = photo.objectUrl;
    }

    return () => {
      cancelled = true;
    };
  }, [availablePhotos]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rafId = window.requestAnimationFrame(() => {
      // Scale down only for preview display while matching exact export aspect & settings
      const maxOut = Math.max(dimensions.outputWidth, dimensions.outputHeight);
      const previewDownscale = Math.min(1, PREVIEW_MAX_EDGE / maxOut);

      const photoEdits: Record<string, PhotoEditState | undefined> = {};
      const photoStickers: Record<string, readonly PlacedSticker[] | undefined> =
        {};
      const photoTextLayers: Record<
        string,
        readonly PlacedTextLayer[] | undefined
      > = {};

      for (const photo of resolvedSlotPhotos) {
        if (!photo) continue;
        photoEdits[photo.id] = editRecords[photo.id]?.present;
        photoStickers[photo.id] = stickerScopes[`photo:${photo.id}`]?.present;
        photoTextLayers[photo.id] = textScopes[`photo:${photo.id}`]?.present;
      }

      const previewSettings: ExportSettings = {
        ...settings,
        qualityPreset:
          previewDownscale < 0.75 ? "standard" : settings.qualityPreset,
      };

      renderExportToCanvas(canvas, {
        layoutConfig,
        freeformSlots,
        settings: previewSettings,
        resolvedSlotPhotos,
        photoEdits,
        photoStickers,
        photoTextLayers,
        compositionStickers,
        compositionTextLayers,
        uploadedAssets,
        decodedPhotos: photoCacheRef.current,
        decodedStickers: stickerImageCacheRef.current,
      });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [
    compositionStickers,
    compositionTextLayers,
    decodeRevision,
    dimensions.outputHeight,
    dimensions.outputWidth,
    editRecords,
    fontsTick,
    layoutConfig,
    freeformSlots,
    photoTick,
    resolvedSlotPhotos,
    settings,
    stickerImageCacheRef,
    stickerScopes,
    textScopes,
    uploadedAssets,
  ]);

  useEffect(() => {
    const cache = photoCacheRef.current;
    const pending = pendingPhotosRef.current;
    return () => {
      cache.clear();
      pending.clear();
    };
  }, []);

  const showCheckerboard =
    settings.format === "png" && settings.transparentBackground;

  return (
    <section
      aria-label="Export preview"
      className="rounded-[2rem] border border-[#f2d6e0] bg-white/90 p-4 shadow-2xl shadow-[#e6c5d2]/30 backdrop-blur-sm sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-serif text-lg text-[#654c55] sm:text-xl">
            Export Preview
          </h2>
          <span className="rounded-full bg-[#fdf1f5] px-3 py-0.5 text-xs font-semibold uppercase text-[#8b6271]">
            {settings.format}
          </span>
          <span className="rounded-full bg-[#f8dce6] px-3 py-0.5 text-xs font-medium tabular-nums text-[#7b4f60]">
            {dimensions.outputWidth} × {dimensions.outputHeight}px
          </span>
        </div>

        <span className="truncate text-xs text-[#9c7b87]">{filename}</span>
      </div>

      <div
        style={
          showCheckerboard
            ? {
                backgroundImage:
                  "linear-gradient(45deg, #f3e4ea 25%, transparent 25%), linear-gradient(-45deg, #f3e4ea 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f3e4ea 75%), linear-gradient(-45deg, transparent 75%, #f3e4ea 75%)",
                backgroundSize: "20px 20px",
                backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
              }
            : undefined
        }
        className={`flex min-h-[340px] items-center justify-center rounded-2xl border border-[#f5dfe7] p-4 sm:min-h-[480px] sm:p-8 ${
          showCheckerboard
            ? "bg-[#fff8fa]"
            : "bg-gradient-to-br from-[#fdf4f7] via-[#fffafa] to-[#f9e7ef]"
        }`}
      >
        <canvas
          ref={canvasRef}
          aria-label={`Export preview at ${dimensions.outputWidth} by ${dimensions.outputHeight} pixels`}
          style={{
            aspectRatio: `${dimensions.outputWidth} / ${dimensions.outputHeight}`,
          }}
          className="mx-auto block h-auto max-h-[68vh] w-auto max-w-full rounded-lg shadow-2xl shadow-[#b992a0]/40"
        />
      </div>
    </section>
  );
}
