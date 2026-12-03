"use client";

import { useEffect, useRef, useState } from "react";
import { resolveCatalogStickerItem } from "@/lib/stickers/geometry";
import type { PlacedSticker, UploadedStickerAsset } from "@/types/stickers";

export interface DecodedStickerCacheResult {
  decodedMapRef: React.RefObject<Map<string, HTMLImageElement>>;
  decodeRevision: number;
}

/**
 * Decodes and caches `HTMLImageElement` instances for built-in SVG stickers
 * and user-uploaded transparent PNGs referenced by `placedStickers`.
 * Never re-decodes unchanged sticker graphics across redraws.
 */
export function useStickerImageCache(
  placedStickers: readonly PlacedSticker[],
  uploadedAssets: readonly UploadedStickerAsset[]
): DecodedStickerCacheResult {
  const decodedMapRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const pendingRef = useRef<Set<string>>(new Set());
  const [decodeRevision, setDecodeRevision] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    const cache = decodedMapRef.current;
    const pending = pendingRef.current;

    const validUploadIds = new Set(uploadedAssets.map((a) => a.id));
    for (const cachedKey of cache.keys()) {
      if (cachedKey.startsWith("custom-") && !validUploadIds.has(cachedKey)) {
        cache.delete(cachedKey);
      }
    }

    const neededIds = new Set<string>();
    for (const placed of placedStickers) {
      neededIds.add(placed.stickerId);
    }

    for (const stickerId of neededIds) {
      if (cache.has(stickerId) || pending.has(stickerId)) {
        continue;
      }
      const catalogItem = resolveCatalogStickerItem(stickerId, uploadedAssets);
      if (!catalogItem || catalogItem.kind === "emoji" || !catalogItem.imageSrc) {
        continue;
      }

      pending.add(stickerId);
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        pending.delete(stickerId);
        if (cancelled) return;
        cache.set(stickerId, img);
        setDecodeRevision((prev) => prev + 1);
      };
      img.onerror = () => {
        pending.delete(stickerId);
        if (cancelled) return;
        setDecodeRevision((prev) => prev + 1);
      };
      img.src = catalogItem.imageSrc;
    }

    return () => {
      cancelled = true;
    };
  }, [placedStickers, uploadedAssets]);

  useEffect(() => {
    const cache = decodedMapRef.current;
    const pending = pendingRef.current;
    return () => {
      cache.clear();
      pending.clear();
    };
  }, []);

  return { decodedMapRef, decodeRevision };
}
