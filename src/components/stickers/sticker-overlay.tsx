"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  computeStickerBox,
  hitTestPlacedStickers,
  normalizeRotationDegrees,
  resolveCatalogStickerItem,
} from "@/lib/stickers/geometry";
import {
  beginStickerInteraction,
  commitStickerInteraction,
  deletePlacedSticker,
  duplicatePlacedSticker,
  selectPlacedSticker,
  updatePlacedSticker,
} from "@/lib/sticker-store";
import type {
  PlacedSticker,
  StickerTargetScope,
  UploadedStickerAsset,
} from "@/types/stickers";

export interface StickerOverlayProps {
  scope: StickerTargetScope;
  stickers: readonly PlacedSticker[];
  selectedStickerId: string | null;
  uploadedAssets: readonly UploadedStickerAsset[];
  logicalWidth: number;
  logicalHeight: number;
  baseFraction: number;
}

type DragMode =
  | {
      kind: "move";
      pointerId: number;
      placedId: string;
      startClientX: number;
      startClientY: number;
      startNormX: number;
      startNormY: number;
      rectWidth: number;
      rectHeight: number;
    }
  | {
      kind: "resize";
      pointerId: number;
      placedId: string;
      centerClientX: number;
      centerClientY: number;
      startDistance: number;
      startScale: number;
    }
  | {
      kind: "rotate";
      pointerId: number;
      placedId: string;
      centerClientX: number;
      centerClientY: number;
      startAngleDeg: number;
      startRotationDeg: number;
    };

/**
 * Transparent interactive pointer/touch overlay aligned 1:1 over a rendered
 * Canvas (`logicalWidth` × `logicalHeight`). Handles hit-testing, drag-to-move,
 * corner resize, rotation handle, and quick duplicate/delete actions.
 */
export function StickerOverlay({
  scope,
  stickers,
  selectedStickerId,
  uploadedAssets,
  logicalWidth,
  logicalHeight,
  baseFraction,
}: StickerOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragMode | null>(null);
  const [activeDragKind, setActiveDragKind] = useState<
    "move" | "resize" | "rotate" | null
  >(null);
  const [containerSize, setContainerSize] = useState<{
    width: number;
    height: number;
  }>({ width: 0, height: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setContainerSize({ width: rect.width, height: rect.height });
    };
    updateSize();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        updateSize();
      });
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [logicalWidth, logicalHeight]);

  const selectedSticker =
    selectedStickerId !== null
      ? (stickers.find((s) => s.id === selectedStickerId) ?? null)
      : null;

  const selectedCatalogItem = selectedSticker
    ? resolveCatalogStickerItem(selectedSticker.stickerId, uploadedAssets)
    : null;

  const selectedBox =
    selectedSticker && selectedCatalogItem && containerSize.width > 0
      ? computeStickerBox(
          selectedSticker,
          selectedCatalogItem,
          0,
          0,
          containerSize.width,
          containerSize.height,
          baseFraction
        )
      : null;

  const handleSurfacePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") {
        return;
      }
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      const hit = hitTestPlacedStickers(
        px,
        py,
        stickers,
        uploadedAssets,
        rect.width,
        rect.height,
        baseFraction
      );

      if (!hit) {
        selectPlacedSticker(scope, null);
        return;
      }

      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      selectPlacedSticker(scope, hit.id);
      beginStickerInteraction(scope);
      setActiveDragKind("move");

      dragRef.current = {
        kind: "move",
        pointerId: e.pointerId,
        placedId: hit.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startNormX: hit.x,
        startNormY: hit.y,
        rectWidth: rect.width,
        rectHeight: rect.height,
      };
    },
    [baseFraction, scope, stickers, uploadedAssets]
  );

  const handleSurfacePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) {
        return;
      }

      if (drag.kind === "move") {
        const dx = (e.clientX - drag.startClientX) / drag.rectWidth;
        const dy = (e.clientY - drag.startClientY) / drag.rectHeight;
        updatePlacedSticker(
          scope,
          drag.placedId,
          { x: drag.startNormX + dx, y: drag.startNormY + dy },
          { transient: true }
        );
      } else if (drag.kind === "resize") {
        const dist = Math.hypot(
          e.clientX - drag.centerClientX,
          e.clientY - drag.centerClientY
        );
        const ratio = dist / Math.max(12, drag.startDistance);
        updatePlacedSticker(
          scope,
          drag.placedId,
          { scale: drag.startScale * ratio },
          { transient: true }
        );
      } else if (drag.kind === "rotate") {
        const currentAngle =
          (Math.atan2(
            e.clientY - drag.centerClientY,
            e.clientX - drag.centerClientX
          ) *
            180) /
          Math.PI;
        const delta = currentAngle - drag.startAngleDeg;
        updatePlacedSticker(
          scope,
          drag.placedId,
          { rotation: normalizeRotationDegrees(drag.startRotationDeg + delta) },
          { transient: true }
        );
      }
    },
    [scope]
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) {
        return;
      }
      if (containerRef.current?.hasPointerCapture(e.pointerId)) {
        containerRef.current.releasePointerCapture(e.pointerId);
      }
      dragRef.current = null;
      setActiveDragKind(null);
      commitStickerInteraction(scope);
    },
    [scope]
  );

  const startResizeHandle = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      if (!selectedSticker || !selectedBox || !containerRef.current) {
        return;
      }
      const rect = containerRef.current.getBoundingClientRect();
      const centerClientX = rect.left + selectedBox.cx;
      const centerClientY = rect.top + selectedBox.cy;
      const startDistance = Math.hypot(
        e.clientX - centerClientX,
        e.clientY - centerClientY
      );

      containerRef.current.setPointerCapture(e.pointerId);
      beginStickerInteraction(scope);
      setActiveDragKind("resize");

      dragRef.current = {
        kind: "resize",
        pointerId: e.pointerId,
        placedId: selectedSticker.id,
        centerClientX,
        centerClientY,
        startDistance: Math.max(12, startDistance),
        startScale: selectedSticker.scale,
      };
    },
    [scope, selectedBox, selectedSticker]
  );

  const startRotateHandle = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      if (!selectedSticker || !selectedBox || !containerRef.current) {
        return;
      }
      const rect = containerRef.current.getBoundingClientRect();
      const centerClientX = rect.left + selectedBox.cx;
      const centerClientY = rect.top + selectedBox.cy;
      const startAngleDeg =
        (Math.atan2(e.clientY - centerClientY, e.clientX - centerClientX) *
          180) /
        Math.PI;

      containerRef.current.setPointerCapture(e.pointerId);
      beginStickerInteraction(scope);
      setActiveDragKind("rotate");

      dragRef.current = {
        kind: "rotate",
        pointerId: e.pointerId,
        placedId: selectedSticker.id,
        centerClientX,
        centerClientY,
        startAngleDeg,
        startRotationDeg: selectedSticker.rotation,
      };
    },
    [scope, selectedBox, selectedSticker]
  );

  return (
    <div
      ref={containerRef}
      onPointerDown={handleSurfacePointerDown}
      onPointerMove={handleSurfacePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      aria-label="Interactive sticker placement area. Tap a sticker to select, drag to move."
      className={`absolute inset-0 z-10 touch-none select-none overflow-hidden rounded-lg ${
        activeDragKind === "move"
          ? "cursor-grabbing"
          : stickers.length > 0
            ? "cursor-grab"
            : "cursor-default"
      }`}
    >
      {selectedSticker && selectedBox && (
        <div
          style={{
            left: `${selectedBox.cx}px`,
            top: `${selectedBox.cy}px`,
            width: `${Math.max(32, selectedBox.width)}px`,
            height: `${Math.max(32, selectedBox.height)}px`,
            transform: `translate(-50%, -50%) rotate(${selectedSticker.rotation}deg)`,
          }}
          className="pointer-events-none absolute rounded-lg border-2 border-dashed border-[#d994ad] shadow-[0_0_0_1px_rgba(255,255,255,0.85)]"
        >
          {/* Rotate Handle (top center stem) */}
          <div className="pointer-events-none absolute -top-7 left-1/2 flex -translate-x-1/2 flex-col items-center">
            <button
              type="button"
              onPointerDown={startRotateHandle}
              aria-label="Rotate selected sticker"
              title="Drag to rotate"
              className="pointer-events-auto flex h-6 w-6 cursor-grab items-center justify-center rounded-full border border-[#d994ad] bg-white text-[11px] font-bold text-[#654c55] shadow-md transition hover:scale-110 active:cursor-grabbing"
            >
              ↻
            </button>
            <span className="h-2 w-0.5 bg-[#d994ad]" />
          </div>

          {/* Delete Quick Handle (top-left) */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              deletePlacedSticker(scope, selectedSticker.id);
            }}
            aria-label="Delete selected sticker"
            title="Delete"
            className="pointer-events-auto absolute -left-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full border border-[#e2a7bc] bg-white text-xs font-bold text-[#b8466e] shadow-md transition hover:scale-110 hover:bg-[#fff0f5]"
          >
            ×
          </button>

          {/* Duplicate Quick Handle (top-right) */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              duplicatePlacedSticker(scope, selectedSticker.id);
            }}
            aria-label="Duplicate selected sticker"
            title="Duplicate"
            className="pointer-events-auto absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full border border-[#d994ad] bg-white text-[11px] font-bold text-[#654c55] shadow-md transition hover:scale-110 hover:bg-[#fff4f8]"
          >
            +
          </button>

          {/* Resize Handle (bottom-right) */}
          <button
            type="button"
            onPointerDown={startResizeHandle}
            aria-label="Resize selected sticker"
            title="Drag to resize"
            className="pointer-events-auto absolute -bottom-3 -right-3 flex h-6 w-6 cursor-nwse-resize items-center justify-center rounded-full border border-white bg-[#d994ad] text-[10px] font-bold text-white shadow-md transition hover:scale-110"
          >
            ⤡
          </button>
        </div>
      )}
    </div>
  );
}
