"use client";

import { useState } from "react";
import {
  SCRAPBOOK_PAPER_META,
  SLOT_FRAME_META,
} from "@/lib/layout-engine";
import {
  addFreeformSlot,
  applyPlaygroundStarterPreset,
  assignPhotoToFreeformSlot,
  deleteSavedArrangement,
  enterPlaygroundMode,
  exitPlaygroundMode,
  loadSavedArrangement,
  removeFreeformSlot,
  reorderFreeformSlot,
  saveCurrentArrangement,
  selectFreeformSlot,
  setCustomCanvasAspect,
  setCustomCanvasDimensions,
  setPaperTexture,
  updateFreeformSlot,
  type PlaygroundStarterId,
} from "@/lib/layout-session-store";
import {
  CANVAS_ASPECT_PRESETS,
  CUSTOM_CANVAS_LIMITS,
  type CanvasAspectPreset,
  type FreeformSlotSpec,
  type LayoutCustomization,
  type SavedLayoutArrangement,
  type SlotFrameStyle,
} from "@/types/layout";
import type { CapturedPhoto } from "@/types/photo-booth";

export interface PlaygroundStudioPanelProps {
  customization: LayoutCustomization;
  freeformSlots: readonly FreeformSlotSpec[];
  selectedSlotId: string | null;
  availablePhotos: readonly CapturedPhoto[];
  resolvedSlotPhotos: readonly (CapturedPhoto | null)[];
  savedArrangements: readonly SavedLayoutArrangement[];
  activeSavedId: string | null;
}

const STARTER_LAYOUTS: readonly {
  id: PlaygroundStarterId;
  label: string;
  desc: string;
}[] = [
  { id: "asymmetric-duo", label: "Asymmetric Duo", desc: "Hero + accent" },
  {
    id: "overlapping-collage",
    label: "Overlapping 4",
    desc: "Layered scrapbook",
  },
  { id: "scrapbook-trio", label: "Scrapbook Trio", desc: "Banner + 2 cutouts" },
  { id: "polaroid-scatter", label: "Polaroid Scatter", desc: "Tilted prints" },
] as const;

export function PlaygroundStudioPanel({
  customization,
  freeformSlots,
  selectedSlotId,
  availablePhotos,
  resolvedSlotPhotos,
  savedArrangements,
  activeSavedId,
}: PlaygroundStudioPanelProps) {
  const [section, setSection] = useState<"canvas" | "scrapbook" | "saved">(
    "scrapbook"
  );
  const [saveName, setSaveName] = useState<string>("");

  const isPlayground = customization.mode === "playground";
  const currentCanvas = customization.customCanvas ?? {
    width: 1200,
    height: 1600,
    aspectPreset: "original" as CanvasAspectPreset,
  };

  const selectedSlot =
    selectedSlotId !== null
      ? (freeformSlots.find((s) => s.id === selectedSlotId) ?? null)
      : null;
  const selectedIndex = selectedSlot
    ? freeformSlots.findIndex((s) => s.id === selectedSlot.id)
    : -1;

  return (
    <section
      aria-label="Layout Playground and Scrapbook Studio"
      className="space-y-4 rounded-3xl border border-[#f2d6e0] bg-white/85 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      {/* Header + Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl text-[#654c55]">
            Scrapbook Playground
          </h2>
          <p className="text-xs text-[#9c7b87]">
            Freeform collage, paper textures &amp; custom canvas
          </p>
        </div>

        <div
          role="group"
          aria-label="Layout mode"
          className="inline-flex rounded-full border border-[#efd2dd] bg-[#fff7fa] p-0.5"
        >
          <button
            type="button"
            aria-pressed={!isPlayground}
            onClick={exitPlaygroundMode}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              !isPlayground
                ? "bg-[#d994ad] text-white shadow-2xs"
                : "text-[#7d5e69] hover:bg-[#fbeaf0]"
            }`}
          >
            Preset Grid
          </button>
          <button
            type="button"
            aria-pressed={isPlayground}
            onClick={() => enterPlaygroundMode(availablePhotos)}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              isPlayground
                ? "bg-[#d994ad] text-white shadow-2xs"
                : "text-[#7d5e69] hover:bg-[#fbeaf0]"
            }`}
          >
            Freeform
          </button>
        </div>
      </div>

      {/* Sub-navigation tabs to avoid overwhelming the user */}
      <div className="grid grid-cols-3 gap-1.5 rounded-full border border-[#f0d4df] bg-[#fff9fb] p-1">
        {(
          [
            { id: "scrapbook", label: "Scrapbook" },
            { id: "canvas", label: "Canvas Size" },
            { id: "saved", label: `Saved (${savedArrangements.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={section === tab.id}
            onClick={() => setSection(tab.id)}
            className={`min-h-8 rounded-full px-2.5 py-1 text-xs font-medium transition ${
              section === tab.id
                ? "bg-[#d994ad] text-white shadow-2xs"
                : "text-[#7d5e69] hover:bg-[#fcecf2]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ==================== TAB 1: SCRAPBOOK & FREEFORM SLOTS ==================== */}
      {section === "scrapbook" && (
        <div className="space-y-4">
          {/* Paper Texture */}
          <div>
            <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#a78290]">
              Paper Texture
            </span>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-2">
              {SCRAPBOOK_PAPER_META.map((paper) => {
                const active =
                  (customization.paperTexture ?? "solid") === paper.id;
                return (
                  <button
                    key={paper.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPaperTexture(paper.id)}
                    className={`rounded-2xl border px-3 py-2 text-left transition ${
                      active
                        ? "border-[#d994ad] bg-[#fef1f6] ring-2 ring-[#f3cddc]"
                        : "border-[#f0d6e0] bg-[#fffafb] hover:bg-[#fdf2f6]"
                    }`}
                  >
                    <span className="block text-xs font-semibold text-[#654c55]">
                      {paper.label}
                    </span>
                    <span className="block truncate text-[10px] text-[#987b85]">
                      {paper.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Starter Freeform Collage Presets */}
          <div>
            <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#a78290]">
              Collage Starters
            </span>
            <div className="grid grid-cols-2 gap-2">
              {STARTER_LAYOUTS.map((starter) => (
                <button
                  key={starter.id}
                  type="button"
                  onClick={() =>
                    applyPlaygroundStarterPreset(starter.id, availablePhotos)
                  }
                  className="rounded-2xl border border-[#f0d6e0] bg-[#fffafb] p-2.5 text-left transition hover:border-[#d994ad] hover:bg-[#fef2f6]"
                >
                  <span className="block text-xs font-semibold text-[#654c55]">
                    {starter.label}
                  </span>
                  <span className="block text-[10px] text-[#987b85]">
                    {starter.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Freeform Slot List + Add Button */}
          {isPlayground ? (
            <div className="space-y-3 rounded-2xl border border-[#f2dbe4] bg-[#fff9fb] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#a78290]">
                  Photo Slots ({freeformSlots.length})
                </span>
                <button
                  type="button"
                  onClick={() => addFreeformSlot(availablePhotos)}
                  className="rounded-full bg-[#d994ad] px-3.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-[#c77d99]"
                >
                  + Add Slot
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {freeformSlots.map((slot, idx) => {
                  const active = slot.id === selectedSlotId;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectFreeformSlot(slot.id)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                        active
                          ? "border-[#d994ad] bg-[#d994ad] text-white"
                          : "border-[#edd0dc] bg-white text-[#755762] hover:bg-[#fcecf2]"
                      }`}
                    >
                      Slot {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Selected Slot Inspector */}
              {selectedSlot && (
                <div className="space-y-3 border-t border-[#f3dce5] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#654c55]">
                      Editing Slot {selectedIndex + 1} (Layer {selectedIndex + 1}
                      )
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFreeformSlot(selectedSlot.id)}
                      className="rounded-full border border-[#eab7c9] bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#b5456d] hover:bg-[#fff0f5]"
                    >
                      Remove Slot
                    </button>
                  </div>

                  {/* Frame Style */}
                  <div>
                    <span className="mb-1.5 block text-[11px] font-medium text-[#755762]">
                      Scrapbook Frame Style
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {SLOT_FRAME_META.map((frame) => (
                        <button
                          key={frame.id}
                          type="button"
                          aria-pressed={selectedSlot.frameStyle === frame.id}
                          onClick={() =>
                            updateFreeformSlot(selectedSlot.id, {
                              frameStyle: frame.id as SlotFrameStyle,
                            })
                          }
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                            selectedSlot.frameStyle === frame.id
                              ? "border-[#d994ad] bg-[#d994ad] text-white"
                              : "border-[#e8c6d4] bg-white text-[#755762] hover:bg-[#fcecf2]"
                          }`}
                        >
                          {frame.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Width, Height, Rotation */}
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] text-[#755762]">
                        <span>Width</span>
                        <span>{Math.round(selectedSlot.width * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        aria-label="Slot width"
                        min={0.14}
                        max={0.92}
                        step={0.02}
                        value={selectedSlot.width}
                        onChange={(e) =>
                          updateFreeformSlot(selectedSlot.id, {
                            width: Number(e.target.value),
                          })
                        }
                        className="h-1.5 w-full cursor-pointer accent-[#d994ad]"
                      />
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] text-[#755762]">
                        <span>Height</span>
                        <span>{Math.round(selectedSlot.height * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        aria-label="Slot height"
                        min={0.14}
                        max={0.92}
                        step={0.02}
                        value={selectedSlot.height}
                        onChange={(e) =>
                          updateFreeformSlot(selectedSlot.id, {
                            height: Number(e.target.value),
                          })
                        }
                        className="h-1.5 w-full cursor-pointer accent-[#d994ad]"
                      />
                    </div>
                    <div>
                      <div className="mb-0.5 flex justify-between text-[10px] text-[#755762]">
                        <span>Tilt</span>
                        <span>{Math.round(selectedSlot.rotation)}°</span>
                      </div>
                      <input
                        type="range"
                        aria-label="Slot rotation"
                        min={-45}
                        max={45}
                        step={1}
                        value={selectedSlot.rotation}
                        onChange={(e) =>
                          updateFreeformSlot(selectedSlot.id, {
                            rotation: Number(e.target.value),
                          })
                        }
                        className="h-1.5 w-full cursor-pointer accent-[#d994ad]"
                      />
                    </div>
                  </div>

                  {/* Layer Order */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={selectedIndex >= freeformSlots.length - 1}
                      onClick={() =>
                        reorderFreeformSlot(selectedSlot.id, "forward")
                      }
                      className="rounded-full border border-[#e6c4d2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#6f515c] disabled:opacity-40"
                    >
                      Bring Forward
                    </button>
                    <button
                      type="button"
                      disabled={selectedIndex <= 0}
                      onClick={() =>
                        reorderFreeformSlot(selectedSlot.id, "backward")
                      }
                      className="rounded-full border border-[#e6c4d2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#6f515c] disabled:opacity-40"
                    >
                      Send Backward
                    </button>
                  </div>

                  {/* Assign Photo to Selected Slot (tap or drag-and-drop) */}
                  <div>
                    <span className="mb-1.5 block text-[11px] font-medium text-[#755762]">
                      Assign Photo (tap or drag onto canvas)
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {availablePhotos.map((photo, pIdx) => {
                        const assigned =
                          resolvedSlotPhotos[selectedIndex]?.id === photo.id;
                        return (
                          <button
                            key={photo.id}
                            type="button"
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData(
                                "application/x-pretty-photo-id",
                                photo.id
                              );
                              e.dataTransfer.effectAllowed = "copy";
                            }}
                            onClick={() =>
                              assignPhotoToFreeformSlot(
                                selectedSlot.id,
                                photo.id
                              )
                            }
                            className={`overflow-hidden rounded-xl border p-1 transition ${
                              assigned
                                ? "border-[#d994ad] bg-[#fef1f6] ring-2 ring-[#f3cddc]"
                                : "border-[#edd0dc] bg-white hover:border-[#dfb0c2]"
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo.objectUrl}
                              alt={`Shot ${pIdx + 1}`}
                              className="aspect-[4/3] w-full rounded-lg object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#e5bfd0] bg-[#fff9fb] p-4 text-center">
              <p className="text-xs text-[#8c6c77]">
                Switch to <strong>Freeform</strong> mode or choose a{" "}
                <strong>Collage Starter</strong> above to move, resize, rotate,
                and overlap individual photos freely.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: CUSTOM CANVAS DIMENSIONS ==================== */}
      {section === "canvas" && (
        <div className="space-y-4">
          <div>
            <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#a78290]">
              Canvas Aspect Ratio
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {CANVAS_ASPECT_PRESETS.map((preset) => {
                const active = currentCanvas.aspectPreset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCustomCanvasAspect(preset)}
                    className={`min-h-9 rounded-full border px-3 py-1 text-xs font-medium capitalize transition ${
                      active
                        ? "border-[#d994ad] bg-[#d994ad] text-white shadow-2xs"
                        : "border-[#efd3de] bg-[#fff9fb] text-[#755762] hover:bg-[#fcecf2]"
                    }`}
                  >
                    {preset === "original" ? "Original" : preset}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#f2dbe4] bg-[#fff9fb] p-3.5">
            <div>
              <label
                htmlFor="canvas-width-input"
                className="mb-1 block text-[11px] font-medium text-[#755762]"
              >
                Width (px)
              </label>
              <input
                id="canvas-width-input"
                type="number"
                min={CUSTOM_CANVAS_LIMITS.min}
                max={CUSTOM_CANVAS_LIMITS.max}
                step={20}
                value={currentCanvas.width}
                onChange={(e) =>
                  setCustomCanvasDimensions(
                    Number(e.target.value),
                    currentCanvas.height
                  )
                }
                className="min-h-9 w-full rounded-full border border-[#e8c6d4] bg-white px-3.5 py-1 text-xs tabular-nums text-[#654c55] outline-none focus:border-[#d994ad]"
              />
            </div>

            <div>
              <label
                htmlFor="canvas-height-input"
                className="mb-1 block text-[11px] font-medium text-[#755762]"
              >
                Height (px)
              </label>
              <input
                id="canvas-height-input"
                type="number"
                min={CUSTOM_CANVAS_LIMITS.min}
                max={CUSTOM_CANVAS_LIMITS.max}
                step={20}
                value={currentCanvas.height}
                onChange={(e) =>
                  setCustomCanvasDimensions(
                    currentCanvas.width,
                    Number(e.target.value)
                  )
                }
                className="min-h-9 w-full rounded-full border border-[#e8c6d4] bg-white px-3.5 py-1 text-xs tabular-nums text-[#654c55] outline-none focus:border-[#d994ad]"
              />
            </div>
            <p className="col-span-2 text-[11px] text-[#9c7b87]">
              Allowed range: {CUSTOM_CANVAS_LIMITS.min}px –{" "}
              {CUSTOM_CANVAS_LIMITS.max}px
            </p>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: SAVED SESSION ARRANGEMENTS ==================== */}
      {section === "saved" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="Name this layout (optional)"
              aria-label="Layout arrangement name"
              className="min-h-9 flex-1 rounded-full border border-[#edd0dc] bg-[#fff9fb] px-3.5 py-1.5 text-xs text-[#654c55] placeholder-[#b2919e] outline-none focus:border-[#d994ad]"
            />
            <button
              type="button"
              onClick={() => {
                saveCurrentArrangement(saveName);
                setSaveName("");
              }}
              className="min-h-9 shrink-0 rounded-full bg-[#d994ad] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#c77d99]"
            >
              Save Current
            </button>
          </div>

          {savedArrangements.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[#e5bfd0] bg-[#fff9fb] p-5 text-center text-xs text-[#987b85]">
              Save multiple layout arrangements during this session to compare
              and switch between them anytime.
            </p>
          ) : (
            <div className="space-y-2">
              {savedArrangements.map((item) => {
                const active = item.id === activeSavedId;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition ${
                      active
                        ? "border-[#d994ad] bg-[#fef1f6]"
                        : "border-[#f0d6e0] bg-[#fffafb]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => loadSavedArrangement(item.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-xs font-semibold text-[#654c55]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#987b85]">
                        {item.customization.mode === "playground"
                          ? `Freeform · ${item.freeformSlots.length} slots`
                          : `${item.customization.layoutId} · ${item.customization.orientation}`}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteSavedArrangement(item.id)}
                      aria-label={`Delete saved layout ${item.name}`}
                      className="rounded-full border border-[#eab7c9] bg-white px-2.5 py-1 text-[11px] font-medium text-[#b5456d] hover:bg-[#fff0f5]"
                    >
                      Delete
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
