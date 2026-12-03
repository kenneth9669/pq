"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CompositionCanvas } from "@/components/layouts/composition-canvas";
import { FreeformSlotOverlay } from "@/components/playground/freeform-slot-overlay";
import { StickerOverlay } from "@/components/stickers/sticker-overlay";
import { TextOverlay } from "@/components/text/text-overlay";
import {
  computeCompositionGeometry,
  getLayoutDefinition,
  getTemplateById,
} from "@/lib/layout-engine";
import { isDefaultPhotoEdit } from "@/lib/photo-edit-engine";
import { usePhotoEditStore } from "@/lib/photo-edit-store";
import type { FreeformSlotSpec, LayoutCustomization } from "@/types/layout";
import type { CapturedPhoto } from "@/types/photo-booth";
import type { PlacedSticker, UploadedStickerAsset } from "@/types/stickers";
import type { PlacedTextLayer } from "@/types/text";

export interface LayoutCanvasPreviewProps {
  customization: LayoutCustomization;
  availablePhotos: readonly CapturedPhoto[];
  resolvedSlotPhotos: readonly (CapturedPhoto | null)[];
  freeformSlots?: readonly FreeformSlotSpec[];
  onSelectPhotoForEdit?: (photoId: string) => void;
  interactivePlayground?: {
    selectedSlotId: string | null;
  };
  interactiveStickers?: {
    stickers: readonly PlacedSticker[];
    selectedStickerId: string | null;
    uploadedAssets: readonly UploadedStickerAsset[];
  };
  interactiveText?: {
    layers: readonly PlacedTextLayer[];
    selectedLayerId: string | null;
  };
}

export function LayoutCanvasPreview({
  customization,
  availablePhotos,
  resolvedSlotPhotos,
  freeformSlots,
  onSelectPhotoForEdit,
  interactivePlayground,
  interactiveStickers,
  interactiveText,
}: LayoutCanvasPreviewProps) {
  const { records: editRecords } = usePhotoEditStore();
  const layoutDef = getLayoutDefinition(customization.layoutId);
  const geometry = useMemo(
    () =>
      computeCompositionGeometry(
        customization,
        customization.mode === "playground" ? freeformSlots : undefined
      ),
    [customization, freeformSlots]
  );

  const activeTemplate = customization.activeTemplateId
    ? getTemplateById(customization.activeTemplateId)
    : null;

  const targetSlotCount =
    customization.mode === "playground" && freeformSlots
      ? freeformSlots.length
      : layoutDef.slotCount;
  const missingCount = Math.max(0, targetSlotCount - availablePhotos.length);

  return (
    <section
      aria-label="Live layout composition preview"
      className="rounded-[2rem] border border-[#f2d6e0] bg-white/85 p-4 shadow-2xl shadow-[#e6c5d2]/30 backdrop-blur-sm sm:p-6"
    >
      {/* Preview metadata header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-serif text-lg text-[#654c55]">
            Live Preview
          </span>
          <span className="rounded-full bg-[#fdf1f5] px-3 py-0.5 text-xs font-medium text-[#8b6271]">
            {customization.mode === "playground"
              ? `Freeform Playground (${targetSlotCount} ${
                  targetSlotCount === 1 ? "slot" : "slots"
                })`
              : `${layoutDef.name} · ${customization.orientation}`}
          </span>
          {activeTemplate && (
            <span className="rounded-full bg-[#f8dce6] px-3 py-0.5 text-xs font-medium text-[#7b4f60]">
              {activeTemplate.accentSymbol} {activeTemplate.name}
            </span>
          )}
        </div>

        <span className="text-xs tabular-nums text-[#a4818e]">
          {geometry.canvasWidth} × {geometry.canvasHeight}px
        </span>
      </div>

      {/* Explicit warning when session has fewer photos than the layout requires */}
      {missingCount > 0 && (
        <div
          role="status"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#eab9cb] bg-[#fff2f7] px-4 py-3 text-xs text-[#7f4d60]"
        >
          <p className="leading-relaxed">
            <strong>
              {customization.mode === "playground"
                ? "This scrapbook layout"
                : layoutDef.name}
            </strong>{" "}
            requires <strong>{targetSlotCount}</strong> photos, while your
            session has <strong>{availablePhotos.length}</strong>.{" "}
            {missingCount === 1
              ? "1 slot remains empty"
              : `${missingCount} slots remain empty`}{" "}
            rather than duplicating photos.
          </p>
          <Link
            href="/camera"
            className="shrink-0 rounded-full bg-[#d994ad] px-4 py-1.5 text-xs font-medium text-white shadow-2xs transition hover:bg-[#c77d99]"
          >
            Capture more in booth
          </Link>
        </div>
      )}

      {/* Responsive Stage Frame */}
      <div className="flex min-h-[340px] items-center justify-center rounded-2xl border border-[#f5dfe7] bg-gradient-to-br from-[#fdf4f7] via-[#fffafa] to-[#f9e7ef] p-4 sm:min-h-[480px] sm:p-8">
        <div className="relative inline-block max-w-full">
          <CompositionCanvas
            customization={customization}
            availablePhotos={availablePhotos}
            resolvedSlotPhotos={resolvedSlotPhotos}
            freeformSlots={
              customization.mode === "playground" ? freeformSlots : undefined
            }
            scale={0.65}
            maxHeightClassName="max-h-[68vh]"
          />
          {interactivePlayground &&
            customization.mode === "playground" &&
            freeformSlots && (
              <FreeformSlotOverlay
                customization={customization}
                freeformSlots={freeformSlots}
                selectedSlotId={interactivePlayground.selectedSlotId}
              />
            )}
          {interactiveStickers && (
            <StickerOverlay
              scope={{ kind: "composition" }}
              stickers={interactiveStickers.stickers}
              selectedStickerId={interactiveStickers.selectedStickerId}
              uploadedAssets={interactiveStickers.uploadedAssets}
              logicalWidth={geometry.canvasWidth}
              logicalHeight={geometry.canvasHeight}
              baseFraction={0.18}
            />
          )}
          {interactiveText && (
            <TextOverlay
              scope={{ kind: "composition" }}
              layers={interactiveText.layers}
              selectedLayerId={interactiveText.selectedLayerId}
              logicalWidth={geometry.canvasWidth}
              logicalHeight={geometry.canvasHeight}
            />
          )}
        </div>
      </div>

      {/* Quick Edit Individual Photos Bar */}
      {onSelectPhotoForEdit && availablePhotos.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f3dce5] bg-[#fff9fb] px-3.5 py-2.5">
          <span className="text-xs font-medium text-[#8a6875]">
            Retouch or filter individual photos:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {availablePhotos.map((photo, index) => {
              const edited = !isDefaultPhotoEdit(
                editRecords[photo.id]?.present
              );
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => onSelectPhotoForEdit(photo.id)}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#ead0db] bg-white px-3 py-1 text-xs font-medium text-[#73515e] transition hover:border-[#d994ad] hover:bg-[#fcecf2]"
                >
                  <span>Edit Shot {index + 1}</span>
                  {edited && (
                    <span
                      aria-hidden="true"
                      className="text-[10px] text-[#d994ad]"
                    >
                      ✦
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
