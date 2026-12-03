"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  computeCompositionGeometry,
  hitTestFreeformSlots,
} from "@/lib/layout-engine";
import {
  assignPhotoToFreeformSlot,
  removeFreeformSlot,
  reorderFreeformSlot,
  selectFreeformSlot,
  updateFreeformSlot,
} from "@/lib/layout-session-store";
import type { FreeformSlotSpec, LayoutCustomization } from "@/types/layout";

export interface FreeformSlotOverlayProps {
  customization: LayoutCustomization;
  freeformSlots: readonly FreeformSlotSpec[];
  selectedSlotId: string | null;
}

type SlotDragMode =
  | {
      kind: "move";
      pointerId: number;
      slotId: string;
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
      slotId: string;
      centerClientX: number;
      centerClientY: number;
      startDistance: number;
      startWidth: number;
      startHeight: number;
    }
  | {
      kind: "rotate";
      pointerId: number;
      slotId: string;
      centerClientX: number;
      centerClientY: number;
      startAngleDeg: number;
      startRotationDeg: number;
    };

/**
 * Interactive pointer/touch overlay for Freeform Playground photo slots.
 * Supports tap-to-select, drag-to-move, corner resize, rotation handle,
 * quick delete/bring-forward controls, and HTML5 drag-and-drop photo assignment.
 */
export function FreeformSlotOverlay({
  customization,
  freeformSlots,
  selectedSlotId,
}: FreeformSlotOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<SlotDragMode | null>(null);
  const [activeDragKind, setActiveDragKind] = useState<
    "move" | "resize" | "rotate" | null
  >(null);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const [containerSize, setContainerSize] = useState<{
    width: number;
    height: number;
  }>({ width: 0, height: 0 });

  const geometry = useMemo(
    () => computeCompositionGeometry(customization, freeformSlots),
    [customization, freeformSlots]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setContainerSize({ width: rect.width, height: rect.height });
    };
    updateSize();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => updateSize());
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [geometry.canvasWidth, geometry.canvasHeight]);

  const scaleX =
    containerSize.width > 0 ? containerSize.width / geometry.canvasWidth : 0;
  const scaleY =
    containerSize.height > 0 ? containerSize.height / geometry.canvasHeight : 0;

  const selectedSpec =
    selectedSlotId !== null
      ? (freeformSlots.find((s) => s.id === selectedSlotId) ?? null)
      : null;

  const selectedRect =
    selectedSlotId !== null
      ? (geometry.slots.find((s) => s.id === selectedSlotId) ?? null)
      : null;

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const el = containerRef.current;
      if (!el || scaleX <= 0 || scaleY <= 0) return;

      const rect = el.getBoundingClientRect();
      const canvasX = (e.clientX - rect.left) / scaleX;
      const canvasY = (e.clientY - rect.top) / scaleY;

      const hit = hitTestFreeformSlots(canvasX, canvasY, geometry.slots);
      if (!hit || !hit.id) {
        selectFreeformSlot(null);
        return;
      }

      const spec = freeformSlots.find((s) => s.id === hit.id);
      if (!spec) return;

      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      selectFreeformSlot(spec.id);
      setActiveDragKind("move");

      dragRef.current = {
        kind: "move",
        pointerId: e.pointerId,
        slotId: spec.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startNormX: spec.x,
        startNormY: spec.y,
        rectWidth: rect.width,
        rectHeight: rect.height,
      };
    },
    [freeformSlots, geometry.slots, scaleX, scaleY]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      if (drag.kind === "move") {
        const dx = (e.clientX - drag.startClientX) / drag.rectWidth;
        const dy = (e.clientY - drag.startClientY) / drag.rectHeight;
        updateFreeformSlot(drag.slotId, {
          x: drag.startNormX + dx,
          y: drag.startNormY + dy,
        });
      } else if (drag.kind === "resize") {
        const dist = Math.hypot(
          e.clientX - drag.centerClientX,
          e.clientY - drag.centerClientY
        );
        const ratio = dist / Math.max(16, drag.startDistance);
        updateFreeformSlot(drag.slotId, {
          width: drag.startWidth * ratio,
          height: drag.startHeight * ratio,
        });
      } else if (drag.kind === "rotate") {
        const currentAngle =
          (Math.atan2(
            e.clientY - drag.centerClientY,
            e.clientX - drag.centerClientX
          ) *
            180) /
          Math.PI;
        updateFreeformSlot(drag.slotId, {
          rotation: drag.startRotationDeg + (currentAngle - drag.startAngleDeg),
        });
      }
    },
    []
  );

  const finishDrag = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (containerRef.current?.hasPointerCapture(e.pointerId)) {
      containerRef.current.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    setActiveDragKind(null);
  }, []);

  const startResize = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      if (!selectedSpec || !selectedRect || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const cx =
        rect.left + (selectedRect.x + selectedRect.width / 2) * scaleX;
      const cy =
        rect.top + (selectedRect.y + selectedRect.height / 2) * scaleY;
      const startDistance = Math.hypot(e.clientX - cx, e.clientY - cy);

      containerRef.current.setPointerCapture(e.pointerId);
      setActiveDragKind("resize");

      dragRef.current = {
        kind: "resize",
        pointerId: e.pointerId,
        slotId: selectedSpec.id,
        centerClientX: cx,
        centerClientY: cy,
        startDistance: Math.max(16, startDistance),
        startWidth: selectedSpec.width,
        startHeight: selectedSpec.height,
      };
    },
    [scaleX, scaleY, selectedRect, selectedSpec]
  );

  const startRotate = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      if (!selectedSpec || !selectedRect || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const cx =
        rect.left + (selectedRect.x + selectedRect.width / 2) * scaleX;
      const cy =
        rect.top + (selectedRect.y + selectedRect.height / 2) * scaleY;
      const startAngleDeg =
        (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;

      containerRef.current.setPointerCapture(e.pointerId);
      setActiveDragKind("rotate");

      dragRef.current = {
        kind: "rotate",
        pointerId: e.pointerId,
        slotId: selectedSpec.id,
        centerClientX: cx,
        centerClientY: cy,
        startAngleDeg,
        startRotationDeg: selectedSpec.rotation,
      };
    },
    [scaleX, scaleY, selectedRect, selectedSpec]
  );

  // HTML5 Drag & Drop support for dropping a captured photo onto any slot
  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      if (!e.dataTransfer.types.includes("application/x-pretty-photo-id")) {
        return;
      }
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      const el = containerRef.current;
      if (!el || scaleX <= 0 || scaleY <= 0) return;
      const rect = el.getBoundingClientRect();
      const hit = hitTestFreeformSlots(
        (e.clientX - rect.left) / scaleX,
        (e.clientY - rect.top) / scaleY,
        geometry.slots
      );
      setDragOverSlotId(hit?.id ?? null);
    },
    [geometry.slots, scaleX, scaleY]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      const photoId = e.dataTransfer.getData("application/x-pretty-photo-id");
      setDragOverSlotId(null);
      if (!photoId) return;
      e.preventDefault();
      const el = containerRef.current;
      if (!el || scaleX <= 0 || scaleY <= 0) return;
      const rect = el.getBoundingClientRect();
      const hit = hitTestFreeformSlots(
        (e.clientX - rect.left) / scaleX,
        (e.clientY - rect.top) / scaleY,
        geometry.slots
      );
      if (hit?.id) {
        assignPhotoToFreeformSlot(hit.id, photoId);
        selectFreeformSlot(hit.id);
      }
    },
    [geometry.slots, scaleX, scaleY]
  );

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOverSlotId(null)}
      onDrop={handleDrop}
      aria-label="Freeform photo playground canvas. Tap a photo slot to select, drag to move, or drop a photo onto a slot."
      className={`absolute inset-0 z-10 touch-none select-none overflow-hidden rounded-lg ${
        activeDragKind === "move"
          ? "cursor-grabbing"
          : freeformSlots.length > 0
            ? "cursor-grab"
            : "cursor-default"
      }`}
    >
      {/* Drop target highlight */}
      {dragOverSlotId &&
        (() => {
          const rect = geometry.slots.find((s) => s.id === dragOverSlotId);
          if (!rect || scaleX <= 0) return null;
          return (
            <div
              style={{
                left: `${(rect.x + rect.width / 2) * scaleX}px`,
                top: `${(rect.y + rect.height / 2) * scaleY}px`,
                width: `${rect.width * scaleX}px`,
                height: `${rect.height * scaleY}px`,
                transform: `translate(-50%, -50%) rotate(${
                  ((rect.rotationRad ?? 0) * 180) / Math.PI
                }deg)`,
              }}
              className="pointer-events-none absolute rounded-lg border-4 border-[#d994ad] bg-[#d994ad]/20"
            />
          );
        })()}

      {/* Selected Freeform Slot Handles */}
      {selectedSpec && selectedRect && scaleX > 0 && (
        <div
          style={{
            left: `${(selectedRect.x + selectedRect.width / 2) * scaleX}px`,
            top: `${(selectedRect.y + selectedRect.height / 2) * scaleY}px`,
            width: `${Math.max(40, selectedRect.width * scaleX)}px`,
            height: `${Math.max(40, selectedRect.height * scaleY)}px`,
            transform: `translate(-50%, -50%) rotate(${selectedSpec.rotation}deg)`,
          }}
          className="pointer-events-none absolute rounded-lg border-2 border-dashed border-[#d994ad] shadow-[0_0_0_1px_rgba(255,255,255,0.85)]"
        >
          {/* Rotate Handle */}
          <div className="pointer-events-none absolute -top-7 left-1/2 flex -translate-x-1/2 flex-col items-center">
            <button
              type="button"
              onPointerDown={startRotate}
              aria-label="Rotate photo slot"
              title="Drag to rotate"
              className="pointer-events-auto flex h-6 w-6 cursor-grab items-center justify-center rounded-full border border-[#d994ad] bg-white text-[11px] font-bold text-[#654c55] shadow-md transition hover:scale-110 active:cursor-grabbing"
            >
              ↻
            </button>
            <span className="h-2 w-0.5 bg-[#d994ad]" />
          </div>

          {/* Delete Slot Handle */}
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              removeFreeformSlot(selectedSpec.id);
            }}
            aria-label="Remove photo slot"
            title="Remove slot"
            className="pointer-events-auto absolute -left-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full border border-[#e2a7bc] bg-white text-xs font-bold text-[#b8466e] shadow-md transition hover:scale-110"
          >
            ×
          </button>

          {/* Bring Forward Handle */}
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              reorderFreeformSlot(selectedSpec.id, "forward");
            }}
            aria-label="Bring photo slot forward"
            title="Bring forward"
            className="pointer-events-auto absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full border border-[#d994ad] bg-white text-[11px] font-bold text-[#654c55] shadow-md transition hover:scale-110"
          >
            ↑
          </button>

          {/* Resize Handle */}
          <button
            type="button"
            onPointerDown={startResize}
            aria-label="Resize photo slot"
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
