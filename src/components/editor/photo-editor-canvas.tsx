"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StickerOverlay } from "@/components/stickers/sticker-overlay";
import { TextOverlay } from "@/components/text/text-overlay";
import { useStickerImageCache } from "@/hooks/use-sticker-image-cache";
import { computeCompositionGeometry } from "@/lib/layout-engine";
import {
  computeEditedCrop,
  drawEditedPhotoToContext,
  isDefaultPhotoEdit,
} from "@/lib/photo-edit-engine";
import {
  beginPhotoEditInteraction,
  commitPhotoEditInteraction,
  setPhotoCrop,
  usePhotoEditStore,
} from "@/lib/photo-edit-store";
import { drawStickersToContext } from "@/lib/stickers/geometry";
import { useStickerStore } from "@/lib/sticker-store";
import { drawTextLayersToContext } from "@/lib/text/renderer";
import { useTextStore } from "@/lib/text-store";
import type { LayoutCustomization } from "@/types/layout";
import type { CapturedPhoto } from "@/types/photo-booth";
import { DEFAULT_PHOTO_EDIT_STATE } from "@/types/photo-edit";
import type { PlacedSticker } from "@/types/stickers";
import type { PlacedTextLayer } from "@/types/text";

export interface PhotoEditorCanvasProps {
  availablePhotos: readonly CapturedPhoto[];
  selectedPhoto: CapturedPhoto;
  selectedPhotoIndex: number;
  customization: LayoutCustomization;
  canUndo: boolean;
  canRedo: boolean;
  interactiveStickers?: boolean;
  interactiveText?: boolean;
  onSelectPhotoId: (photoId: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onResetAll: () => void;
  onDone: () => void;
}

const EMPTY_PHOTO_STICKERS: readonly PlacedSticker[] = [];
const EMPTY_PHOTO_TEXT_LAYERS: readonly PlacedTextLayer[] = [];

export function PhotoEditorCanvas({
  availablePhotos,
  selectedPhoto,
  selectedPhotoIndex,
  customization,
  canUndo,
  canRedo,
  interactiveStickers = false,
  interactiveText = false,
  onSelectPhotoId,
  onUndo,
  onRedo,
  onResetAll,
  onDone,
}: PhotoEditorCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const decodedImageRef = useRef<{
    id: string;
    img: HTMLImageElement;
  } | null>(null);

  const [imageReadyTick, setImageReadyTick] = useState<number>(0);
  const [isComparingOriginal, setIsComparingOriginal] =
    useState<boolean>(false);
  const [isDraggingPan, setIsDraggingPan] = useState<boolean>(false);
  const [previewAspectMode, setPreviewAspectMode] = useState<
    "slot" | "original"
  >("slot");

  const { records } = usePhotoEditStore();
  const { scopes: stickerScopes, selectedByScope, uploadedAssets } =
    useStickerStore();
  const { scopes: textScopes, selectedByScope: textSelectedByScope } =
    useTextStore();
  const photoScopeKey = `photo:${selectedPhoto.id}`;
  const photoStickers =
    stickerScopes[photoScopeKey]?.present ?? EMPTY_PHOTO_STICKERS;
  const photoTextLayers =
    textScopes[photoScopeKey]?.present ?? EMPTY_PHOTO_TEXT_LAYERS;
  const selectedStickerId = selectedByScope[photoScopeKey] ?? null;
  const selectedTextLayerId = textSelectedByScope[photoScopeKey] ?? null;

  const { decodedMapRef: stickerImageCacheRef, decodeRevision } =
    useStickerImageCache(photoStickers, uploadedAssets);

  const editState =
    records[selectedPhoto.id]?.present ?? DEFAULT_PHOTO_EDIT_STATE;
  const hasEdits = !isDefaultPhotoEdit(editState);

  // Compute target frame dimensions matching either the active layout slot or original photo aspect
  const targetDimensions = useMemo(() => {
    if (previewAspectMode === "original") {
      const maxEdge = 960;
      const ratio =
        selectedPhoto.width > 0 && selectedPhoto.height > 0
          ? selectedPhoto.width / selectedPhoto.height
          : 4 / 3;
      if (ratio >= 1) {
        return { width: maxEdge, height: Math.round(maxEdge / ratio) };
      }
      return { width: Math.round(maxEdge * ratio), height: maxEdge };
    }

    const geometry = computeCompositionGeometry(customization);
    const firstSlot = geometry.slots[0];
    const slotRatio =
      firstSlot && firstSlot.height > 0
        ? firstSlot.width / firstSlot.height
        : 4 / 3;
    const maxEdge = 920;
    if (slotRatio >= 1) {
      return { width: maxEdge, height: Math.round(maxEdge / slotRatio) };
    }
    return { width: Math.round(maxEdge * slotRatio), height: maxEdge };
  }, [
    customization,
    previewAspectMode,
    selectedPhoto.height,
    selectedPhoto.width,
  ]);

  // Decode the selected photo's objectUrl once per photo selection
  useEffect(() => {
    let cancelled = false;
    if (decodedImageRef.current?.id === selectedPhoto.id) {
      return;
    }

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (cancelled) return;
      decodedImageRef.current = { id: selectedPhoto.id, img };
      setImageReadyTick((prev) => prev + 1);
    };
    img.src = selectedPhoto.objectUrl;

    return () => {
      cancelled = true;
    };
  }, [selectedPhoto.id, selectedPhoto.objectUrl]);

  // Render the individual photo preview using the shared non-destructive Canvas pipeline
  useEffect(() => {
    const canvas = canvasRef.current;
    const decoded = decodedImageRef.current;
    if (!canvas || !decoded || decoded.id !== selectedPhoto.id) {
      return;
    }

    const rafId = window.requestAnimationFrame(() => {
      const { width, height } = targetDimensions;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      drawEditedPhotoToContext(
        ctx,
        decoded.img,
        decoded.img.naturalWidth || selectedPhoto.width,
        decoded.img.naturalHeight || selectedPhoto.height,
        0,
        0,
        width,
        height,
        isComparingOriginal ? DEFAULT_PHOTO_EDIT_STATE : editState
      );

      if (!isComparingOriginal && photoStickers.length > 0) {
        drawStickersToContext(
          ctx,
          photoStickers,
          uploadedAssets,
          stickerImageCacheRef.current,
          0,
          0,
          width,
          height,
          0.24
        );
      }

      if (!isComparingOriginal && photoTextLayers.length > 0) {
        drawTextLayersToContext(
          ctx,
          photoTextLayers,
          0,
          0,
          width,
          height
        );
      }

      // Draw subtle rule-of-thirds guide while dragging crop/reposition
      if (isDraggingPan && !isComparingOriginal) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.58)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(width / 3, 0);
        ctx.lineTo(width / 3, height);
        ctx.moveTo((width * 2) / 3, 0);
        ctx.lineTo((width * 2) / 3, height);
        ctx.moveTo(0, height / 3);
        ctx.lineTo(width, height / 3);
        ctx.moveTo(0, (height * 2) / 3);
        ctx.lineTo(width, (height * 2) / 3);
        ctx.stroke();
        ctx.restore();
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [
    editState,
    imageReadyTick,
    isComparingOriginal,
    isDraggingPan,
    selectedPhoto.height,
    selectedPhoto.id,
    selectedPhoto.width,
    targetDimensions,
    photoStickers,
    photoTextLayers,
    uploadedAssets,
    decodeRevision,
    stickerImageCacheRef,
  ]);

  // Interactive Pointer Drag-to-Reposition state
  const dragOriginRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
    rectWidth: number;
    rectHeight: number;
  } | null>(null);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") {
        return;
      }
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }

      e.currentTarget.setPointerCapture(e.pointerId);
      beginPhotoEditInteraction(selectedPhoto.id);
      setIsDraggingPan(true);

      dragOriginRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startPanX: editState.crop.panX,
        startPanY: editState.crop.panY,
        rectWidth: rect.width,
        rectHeight: rect.height,
      };
    },
    [editState.crop.panX, editState.crop.panY, selectedPhoto.id]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const drag = dragOriginRef.current;
      if (!drag || drag.pointerId !== e.pointerId) {
        return;
      }

      const dx = e.clientX - drag.startClientX;
      const dy = e.clientY - drag.startClientY;

      const srcW = selectedPhoto.width || 1920;
      const srcH = selectedPhoto.height || 1080;
      const crop = computeEditedCrop(
        srcW,
        srcH,
        targetDimensions.width,
        targetDimensions.height,
        {
          zoom: editState.crop.zoom,
          panX: 0,
          panY: 0,
        }
      );

      const maxShiftX = (srcW - crop.sWidth) / 2;
      const maxShiftY = (srcH - crop.sHeight) / 2;

      // Dragging photo right reveals content to the left (subtract delta)
      const nextPanX =
        maxShiftX > 0.5
          ? drag.startPanX - (dx / drag.rectWidth) * (crop.sWidth / maxShiftX)
          : 0;
      const nextPanY =
        maxShiftY > 0.5
          ? drag.startPanY - (dy / drag.rectHeight) * (crop.sHeight / maxShiftY)
          : 0;

      setPhotoCrop(
        selectedPhoto.id,
        { panX: nextPanX, panY: nextPanY },
        { transient: true }
      );
    },
    [
      editState.crop.zoom,
      selectedPhoto.height,
      selectedPhoto.id,
      selectedPhoto.width,
      targetDimensions.height,
      targetDimensions.width,
    ]
  );

  const finishPointerDrag = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const drag = dragOriginRef.current;
      if (!drag || drag.pointerId !== e.pointerId) {
        return;
      }
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragOriginRef.current = null;
      setIsDraggingPan(false);
      commitPhotoEditInteraction(selectedPhoto.id);
    },
    [selectedPhoto.id]
  );

  return (
    <section
      aria-label={`Editing Shot ${selectedPhotoIndex + 1} of ${availablePhotos.length}`}
      className="rounded-[2rem] border border-[#f2d6e0] bg-white/90 p-4 shadow-2xl shadow-[#e6c5d2]/30 backdrop-blur-sm sm:p-6"
    >
      {/* Top Bar: Active Shot Indicator + Undo / Redo / Apply */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-serif text-lg text-[#654c55] sm:text-xl">
            Editing Shot {selectedPhotoIndex + 1} of {availablePhotos.length}
          </span>
          {hasEdits && (
            <span className="rounded-full bg-[#fce7f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#9a4f6c]">
              Edited ✦
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo photo adjustment"
            className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#edd0dc] bg-[#fff8fa] px-3 py-1 text-xs font-medium text-[#6f515c] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span aria-hidden="true">↶</span>
            <span>Undo</span>
          </button>

          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="Redo (Ctrl+Y)"
            aria-label="Redo photo adjustment"
            className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#edd0dc] bg-[#fff8fa] px-3 py-1 text-xs font-medium text-[#6f515c] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span aria-hidden="true">↷</span>
            <span>Redo</span>
          </button>

          <button
            type="button"
            disabled={!hasEdits}
            onClick={onResetAll}
            className="min-h-8 rounded-full border border-[#edd0dc] bg-white px-3 py-1 text-xs font-medium text-[#9c6076] transition hover:bg-[#fdf0f4] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Reset
          </button>

          <button
            type="button"
            onClick={onDone}
            className="min-h-8 rounded-full bg-[#d994ad] px-4 py-1 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#c77d99]"
          >
            Apply &amp; Done ✓
          </button>
        </div>
      </div>

      {/* Quick Shot Selector Strip */}
      <div
        role="group"
        aria-label="Select captured photo to edit"
        className="mb-3.5 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex flex-wrap gap-1.5">
          {availablePhotos.map((photo, idx) => {
            const isCurrent = photo.id === selectedPhoto.id;
            const photoEdited = !isDefaultPhotoEdit(records[photo.id]?.present);
            return (
              <button
                key={photo.id}
                type="button"
                aria-pressed={isCurrent}
                onClick={() => onSelectPhotoId(photo.id)}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  isCurrent
                    ? "border-[#d994ad] bg-[#d994ad] text-white shadow-2xs"
                    : "border-[#edd0dc] bg-[#fff9fb] text-[#755762] hover:bg-[#fcecf2]"
                }`}
              >
                <span>Shot {idx + 1}</span>
                {photoEdited && (
                  <span
                    aria-label="edited"
                    className={`h-1.5 w-1.5 rounded-full ${
                      isCurrent ? "bg-white" : "bg-[#d994ad]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Preview aspect ratio"
            className="inline-flex rounded-full border border-[#efd2dd] bg-[#fff7fa] p-0.5 text-[11px]"
          >
            <button
              type="button"
              aria-pressed={previewAspectMode === "slot"}
              onClick={() => setPreviewAspectMode("slot")}
              className={`rounded-full px-2.5 py-0.5 font-medium transition ${
                previewAspectMode === "slot"
                  ? "bg-[#d994ad] text-white"
                  : "text-[#80606c]"
              }`}
            >
              Slot Crop
            </button>
            <button
              type="button"
              aria-pressed={previewAspectMode === "original"}
              onClick={() => setPreviewAspectMode("original")}
              className={`rounded-full px-2.5 py-0.5 font-medium transition ${
                previewAspectMode === "original"
                  ? "bg-[#d994ad] text-white"
                  : "text-[#80606c]"
              }`}
            >
              Full Frame
            </button>
          </div>

          {hasEdits && (
            <button
              type="button"
              onPointerDown={() => setIsComparingOriginal(true)}
              onPointerUp={() => setIsComparingOriginal(false)}
              onPointerLeave={() => setIsComparingOriginal(false)}
              onPointerCancel={() => setIsComparingOriginal(false)}
              className="rounded-full border border-[#ebd0db] bg-[#fff8fa] px-2.5 py-1 text-[11px] font-medium text-[#7b5865] select-none transition active:bg-[#f8dce6]"
            >
              Hold Original
            </button>
          )}
        </div>
      </div>

      {/* Interactive Photo Stage */}
      <div className="relative flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-[#f5dfe7] bg-gradient-to-br from-[#fdf4f7] via-[#fffafa] to-[#f9e7ef] p-4 sm:min-h-[400px] sm:p-6">
        <div className="relative inline-block max-w-full">
          <canvas
            ref={canvasRef}
            onPointerDown={
              interactiveStickers || interactiveText
                ? undefined
                : handlePointerDown
            }
            onPointerMove={
              interactiveStickers || interactiveText
                ? undefined
                : handlePointerMove
            }
            onPointerUp={
              interactiveStickers || interactiveText
                ? undefined
                : finishPointerDrag
            }
            onPointerCancel={
              interactiveStickers || interactiveText
                ? undefined
                : finishPointerDrag
            }
            aria-label={`Interactive preview for Shot ${selectedPhotoIndex + 1}. Drag on photo to reposition crop.`}
            style={{
              aspectRatio: `${targetDimensions.width} / ${targetDimensions.height}`,
            }}
            className={`mx-auto block h-auto max-h-[54vh] w-auto max-w-full touch-none rounded-xl shadow-xl shadow-[#b992a0]/35 select-none ${
              interactiveStickers || interactiveText
                ? "cursor-default"
                : isDraggingPan
                  ? "cursor-grabbing"
                  : "cursor-grab"
            }`}
          />
          {interactiveStickers && (
            <StickerOverlay
              scope={{ kind: "photo", photoId: selectedPhoto.id }}
              stickers={photoStickers}
              selectedStickerId={selectedStickerId}
              uploadedAssets={uploadedAssets}
              logicalWidth={targetDimensions.width}
              logicalHeight={targetDimensions.height}
              baseFraction={0.24}
            />
          )}
          {interactiveText && (
            <TextOverlay
              scope={{ kind: "photo", photoId: selectedPhoto.id }}
              layers={photoTextLayers}
              selectedLayerId={selectedTextLayerId}
              logicalWidth={targetDimensions.width}
              logicalHeight={targetDimensions.height}
            />
          )}
        </div>

        <p className="mt-3 text-center text-[11px] text-[#9b7a86]">
          {interactiveStickers
            ? "Tap any sticker to select, drag to move, or use handles to resize & rotate"
            : interactiveText
              ? "Tap any text layer to select, drag to move, or use handles to resize & rotate"
              : `Drag directly on the photo to reframe · Original ${selectedPhoto.width}×${selectedPhoto.height} PNG preserved untouched`}
        </p>
      </div>
    </section>
  );
}
