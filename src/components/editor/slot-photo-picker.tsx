"use client";

import Link from "next/link";
import { useState } from "react";
import { isDefaultPhotoEdit } from "@/lib/photo-edit-engine";
import { usePhotoEditStore } from "@/lib/photo-edit-store";
import type { CapturedPhoto } from "@/types/photo-booth";

export interface SlotPhotoPickerProps {
  availablePhotos: readonly CapturedPhoto[];
  resolvedSlotPhotos: readonly (CapturedPhoto | null)[];
  onAssignPhotoToSlot: (slotIndex: number, photoId: string) => void;
  onResetAssignments: () => void;
  onEditPhoto?: (photoId: string) => void;
}

export function SlotPhotoPicker({
  availablePhotos,
  resolvedSlotPhotos,
  onAssignPhotoToSlot,
  onResetAssignments,
  onEditPhoto,
}: SlotPhotoPickerProps) {
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const { records: editRecords } = usePhotoEditStore();
  const clampedSlot = Math.min(
    selectedSlot,
    Math.max(0, resolvedSlotPhotos.length - 1)
  );

  return (
    <section
      aria-label="Session photos and slot assignment"
      className="rounded-3xl border border-[#f2d6e0] bg-white/85 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl text-[#654c55]">
            Captured Photos
          </h2>
          <p className="text-xs text-[#9c7b87]">
            Choose a frame slot below, then tap a captured photo to place it
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetAssignments}
            className="rounded-full border border-[#edd0dc] bg-[#fff8fa] px-3 py-1 text-[11px] font-medium text-[#7c5d69] transition hover:bg-[#fcecf2]"
          >
            Auto Order
          </button>
          <Link
            href="/camera"
            className="rounded-full border border-[#e5bdd0] bg-[#fdf0f5] px-3 py-1 text-[11px] font-medium text-[#7b4f60] transition hover:bg-[#fae2ec]"
          >
            Booth Collection
          </Link>
        </div>
      </div>

      {/* Active Slot Selector Pills */}
      <div
        role="group"
        aria-label="Target frame slot"
        className="mb-3 flex flex-wrap gap-1.5"
      >
        {resolvedSlotPhotos.map((slotPhoto, idx) => {
          const isSelected = clampedSlot === idx;
          return (
            <button
              key={idx}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedSlot(idx)}
              className={`min-h-8 rounded-full border px-3 py-1 text-xs font-medium transition ${
                isSelected
                  ? "border-[#d994ad] bg-[#d994ad] text-white shadow-2xs"
                  : slotPhoto
                    ? "border-[#edd0dc] bg-[#fff9fb] text-[#6e515c] hover:bg-[#fcecf2]"
                    : "border-dashed border-[#dfa8bc] bg-[#fff3f7] text-[#a8647d]"
              }`}
            >
              Slot #{idx + 1}
              {!slotPhoto ? " (empty)" : ""}
            </button>
          );
        })}
      </div>

      {/* Captured Session Thumbnails */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
        {availablePhotos.map((photo, index) => {
          const assignedSlotIndex = resolvedSlotPhotos.findIndex(
            (item) => item?.id === photo.id
          );
          const isInSelectedSlot = assignedSlotIndex === clampedSlot;
          const isEdited = !isDefaultPhotoEdit(editRecords[photo.id]?.present);

          return (
            <div
              key={photo.id}
              className={`group relative overflow-hidden rounded-2xl border p-2 transition ${
                isInSelectedSlot
                  ? "border-[#d994ad] bg-[#fef1f6] ring-2 ring-[#f3cddc]"
                  : "border-[#eed3de] bg-[#fffafb] hover:border-[#dfb0c2]"
              }`}
            >
              <button
                type="button"
                onClick={() => onAssignPhotoToSlot(clampedSlot, photo.id)}
                aria-label={`Place captured shot ${index + 1} into slot ${
                  clampedSlot + 1
                }`}
                className="block w-full text-left"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f6e4ec]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.objectUrl}
                    alt={`Captured shot ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {isEdited && (
                    <span className="absolute left-1.5 top-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-[#9a4f6c] shadow-2xs">
                      Edited
                    </span>
                  )}
                  {assignedSlotIndex !== -1 && (
                    <span className="absolute right-1.5 top-1.5 rounded-full bg-[#654c55]/85 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">
                      Slot #{assignedSlotIndex + 1}
                    </span>
                  )}
                </div>
              </button>

              <div className="mt-2 flex items-center justify-between gap-1 px-0.5">
                <span className="text-[11px] font-medium text-[#7b5d68]">
                  Shot {index + 1}
                </span>
                {onEditPhoto && (
                  <button
                    type="button"
                    onClick={() => onEditPhoto(photo.id)}
                    aria-label={`Edit Shot ${index + 1}`}
                    className="rounded-full border border-[#ebd0db] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#7b5060] transition hover:border-[#d994ad] hover:bg-[#fcecf2]"
                  >
                    Edit ✦
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
