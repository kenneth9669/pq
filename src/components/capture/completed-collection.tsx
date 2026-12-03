"use client";

import Link from "next/link";
import type { CapturedPhoto } from "@/types/photo-booth";

export interface CompletedCollectionProps {
  slots: (CapturedPhoto | null)[];
  isCameraReady: boolean;
  onRetakePhoto: (slotIndex: number) => void;
  onRestartSession: () => void;
  onResetSession: () => void;
}

export function CompletedCollection({
  slots,
  isCameraReady,
  onRetakePhoto,
  onRestartSession,
  onResetSession,
}: CompletedCollectionProps) {
  const photos = slots
    .map((photo, index) => ({ photo, index }))
    .filter(
      (entry): entry is { photo: CapturedPhoto; index: number } =>
        entry.photo !== null
    );

  if (photos.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Completed photo collection"
      className="rounded-[2rem] border border-[#f2d6e0] bg-white/90 p-6 shadow-2xl shadow-[#e6c5d2]/30 backdrop-blur-sm sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f5e1e9] pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#c18b9f]">
            Session Complete ✦
          </p>
          <h2 className="mt-1 font-serif text-2xl text-[#654c55] sm:text-3xl">
            Your PRETTY Collection <span className="text-[#d994ad]">♡</span>
          </h2>
          <p className="mt-1 text-xs text-[#987b85]">
            All {photos.length} full-resolution photos are stored in browser
            memory. Retake any individual shot below or restart the session.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResetSession}
            className="min-h-10 rounded-full border border-[#edd0dc] bg-[#fff8fa] px-5 py-2 text-xs font-medium text-[#755762] transition hover:bg-[#fcecf2]"
          >
            New Session Settings
          </button>
          <button
            type="button"
            disabled={!isCameraReady}
            onClick={onRestartSession}
            className="min-h-10 rounded-full border border-[#e3b3c6] bg-[#fdf0f5] px-5 py-2 text-xs font-medium text-[#7a4f60] transition hover:bg-[#fae2ec] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Retake All Photos
          </button>
          <Link
            href="/editor"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#d994ad] px-6 py-2 text-xs font-semibold tracking-wide text-white shadow-md shadow-[#e8c4d1]/60 transition hover:-translate-y-0.5 hover:bg-[#c77d99]"
          >
            <span>Choose Layout &amp; Customize</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {photos.map(({ photo, index }) => (
          <figure
            key={photo.id}
            className="flex flex-col rounded-2xl border border-[#f1d8e2] bg-[#fffafb] p-3 shadow-md shadow-[#e6c5d2]/20"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f7e5ed]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.objectUrl}
                alt={`Completed shot ${index + 1}`}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#654c55] shadow-sm">
                Shot {index + 1}
              </span>
            </div>

            <figcaption className="mt-3 flex items-center justify-between gap-2">
              <span className="text-xs tabular-nums text-[#9c7b87]">
                {photo.width} × {photo.height} PNG
              </span>
              <button
                type="button"
                disabled={!isCameraReady}
                onClick={() => onRetakePhoto(index)}
                aria-label={`Retake shot ${index + 1}`}
                className="min-h-8 rounded-full border border-[#e7c5d3] bg-white px-3.5 py-1 text-xs font-medium text-[#734f5c] transition hover:border-[#d994ad] hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Retake #{index + 1}
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
