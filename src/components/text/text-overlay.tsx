"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  computeTextLayerBox,
  hitTestTextLayers,
  normalizeTextRotationDegrees,
} from "@/lib/text/renderer";
import {
  beginTextInteraction,
  commitTextInteraction,
  deleteTextLayer,
  duplicateTextLayer,
  selectTextLayer,
  updateTextLayer,
} from "@/lib/text-store";
import type { PlacedTextLayer, TextTargetScope } from "@/types/text";

export interface TextOverlayProps {
  scope: TextTargetScope;
  layers: readonly PlacedTextLayer[];
  selectedLayerId: string | null;
  logicalWidth: number;
  logicalHeight: number;
}

type TextDragMode =
  | {
      kind: "move";
      pointerId: number;
      layerId: string;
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
      layerId: string;
      centerClientX: number;
      centerClientY: number;
      startDistance: number;
      startScale: number;
    }
  | {
      kind: "rotate";
      pointerId: number;
      layerId: string;
      centerClientX: number;
      centerClientY: number;
      startAngleDeg: number;
      startRotationDeg: number;
    };

let sharedMeasureCtx: CanvasRenderingContext2D | null = null;
function getSharedTextMeasureContext(): CanvasRenderingContext2D | null {
  if (sharedMeasureCtx) {
    return sharedMeasureCtx;
  }
  if (typeof document === "undefined") {
    return null;
  }
  sharedMeasureCtx = document.createElement("canvas").getContext("2d");
  return sharedMeasureCtx;
}

export function TextOverlay({
  scope,
  layers,
  selectedLayerId,
  logicalWidth,
  logicalHeight,
}: TextOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<TextDragMode | null>(null);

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

  const selectedLayer =
    selectedLayerId !== null
      ? (layers.find((l) => l.id === selectedLayerId) ?? null)
      : null;

  const selectedBox = useMemo(() => {
    if (!selectedLayer || containerSize.width <= 0 || containerSize.height <= 0) {
      return null;
    }
    return computeTextLayerBox(
      selectedLayer,
      0,
      0,
      containerSize.width,
      containerSize.height,
      getSharedTextMeasureContext()
    );
  }, [containerSize.height, containerSize.width, selectedLayer]);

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

      const hit = hitTestTextLayers(
        px,
        py,
        layers,
        rect.width,
        rect.height,
        getSharedTextMeasureContext()
      );

      if (!hit) {
        selectTextLayer(scope, null);
        return;
      }

      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      selectTextLayer(scope, hit.id);
      beginTextInteraction(scope);
      setActiveDragKind("move");

      dragRef.current = {
        kind: "move",
        pointerId: e.pointerId,
        layerId: hit.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startNormX: hit.x,
        startNormY: hit.y,
        rectWidth: rect.width,
        rectHeight: rect.height,
      };
    },
    [layers, scope]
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
        updateTextLayer(
          scope,
          drag.layerId,
          { x: drag.startNormX + dx, y: drag.startNormY + dy },
          { transient: true }
        );
      } else if (drag.kind === "resize") {
        const dist = Math.hypot(
          e.clientX - drag.centerClientX,
          e.clientY - drag.centerClientY
        );
        const ratio = dist / Math.max(12, drag.startDistance);
        updateTextLayer(
          scope,
          drag.layerId,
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
        updateTextLayer(
          scope,
          drag.layerId,
          {
            rotation: normalizeTextRotationDegrees(
              drag.startRotationDeg + delta
            ),
          },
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
      commitTextInteraction(scope);
    },
    [scope]
  );

  const startResizeHandle = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      if (!selectedLayer || !selectedBox || !containerRef.current) {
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
      beginTextInteraction(scope);
      setActiveDragKind("resize");

      dragRef.current = {
        kind: "resize",
        pointerId: e.pointerId,
        layerId: selectedLayer.id,
        centerClientX,
        centerClientY,
        startDistance: Math.max(12, startDistance),
        startScale: selectedLayer.scale,
      };
    },
    [scope, selectedBox, selectedLayer]
  );

  const startRotateHandle = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      if (!selectedLayer || !selectedBox || !containerRef.current) {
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
      beginTextInteraction(scope);
      setActiveDragKind("rotate");

      dragRef.current = {
        kind: "rotate",
        pointerId: e.pointerId,
        layerId: selectedLayer.id,
        centerClientX,
        centerClientY,
        startAngleDeg,
        startRotationDeg: selectedLayer.rotation,
      };
    },
    [scope, selectedBox, selectedLayer]
  );

  return (
    <div
      ref={containerRef}
      onPointerDown={handleSurfacePointerDown}
      onPointerMove={handleSurfacePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      aria-label="Interactive text placement area. Tap a text layer to select, drag to move."
      className={`absolute inset-0 z-10 touch-none select-none overflow-hidden rounded-lg ${
        activeDragKind === "move"
          ? "cursor-grabbing"
          : layers.length > 0
            ? "cursor-grab"
            : "cursor-default"
      }`}
    >
      {selectedLayer && selectedBox && (
        <div
          style={{
            left: `${selectedBox.cx}px`,
            top: `${selectedBox.cy}px`,
            width: `${Math.max(48, selectedBox.width)}px`,
            height: `${Math.max(28, selectedBox.height)}px`,
            transform: `translate(-50%, -50%) rotate(${selectedLayer.rotation}deg)`,
          }}
          className="pointer-events-none absolute rounded-lg border-2 border-dashed border-[#d994ad] shadow-[0_0_0_1px_rgba(255,255,255,0.85)]"
        >
          {/* Rotate Handle */}
          <div className="pointer-events-none absolute -top-7 left-1/2 flex -translate-x-1/2 flex-col items-center">
            <button
              type="button"
              onPointerDown={startRotateHandle}
              aria-label="Rotate selected text"
              title="Drag to rotate"
              className="pointer-events-auto flex h-6 w-6 cursor-grab items-center justify-center rounded-full border border-[#d994ad] bg-white text-[11px] font-bold text-[#654c55] shadow-md transition hover:scale-110 active:cursor-grabbing"
            >
              ↻
            </button>
            <span className="h-2 w-0.5 bg-[#d994ad]" />
          </div>

          {/* Delete Quick Handle */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              deleteTextLayer(scope, selectedLayer.id);
            }}
            aria-label="Delete selected text"
            title="Delete"
            className="pointer-events-auto absolute -left-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full border border-[#e2a7bc] bg-white text-xs font-bold text-[#b8466e] shadow-md transition hover:scale-110 hover:bg-[#fff0f5]"
          >
            ×
          </button>

          {/* Duplicate Quick Handle */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              duplicateTextLayer(scope, selectedLayer.id);
            }}
            aria-label="Duplicate selected text"
            title="Duplicate"
            className="pointer-events-auto absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full border border-[#d994ad] bg-white text-[11px] font-bold text-[#654c55] shadow-md transition hover:scale-110 hover:bg-[#fff4f8]"
          >
            +
          </button>

          {/* Resize Handle */}
          <button
            type="button"
            onPointerDown={startResizeHandle}
            aria-label="Resize selected text"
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
