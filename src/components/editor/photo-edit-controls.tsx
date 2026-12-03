"use client";

import { useState } from "react";
import {
  CAMERA_EFFECT_CATEGORY_TABS,
  CAMERA_EFFECT_DEFINITIONS,
  getCameraEffectDefinition,
  sanitizeEffectIntensity,
} from "@/lib/effects/pixel-effects";
import {
  FILTER_CATEGORIES,
  FILTER_PRESETS,
  isDefaultCrop,
  isDefaultPhotoEdit,
} from "@/lib/photo-edit-engine";
import {
  EFFECT_INTENSITY_LIMITS,
  type CameraEffectCategoryId,
  type CameraEffectId,
} from "@/types/effects";
import {
  ADJUSTMENT_LIMITS,
  CROP_PAN_LIMITS,
  CROP_ZOOM_LIMITS,
  type FilterCategoryId,
  type FilterPresetId,
  type PhotoCropSettings,
  type PhotoEditState,
  type PhotoToneAdjustments,
} from "@/types/photo-edit";

export interface PhotoEditControlsProps {
  photoIndex: number;
  editState: PhotoEditState;
  canUndo: boolean;
  canRedo: boolean;
  onBeginInteraction: () => void;
  onCommitInteraction: () => void;
  onSelectPreset: (presetId: FilterPresetId) => void;
  onSelectEffect: (effectId: CameraEffectId) => void;
  onChangeEffectIntensity: (intensity: number, transient: boolean) => void;
  onChangeAdjustment: (
    key: keyof PhotoToneAdjustments,
    value: number,
    transient: boolean
  ) => void;
  onResetSingleAdjustment: (key: keyof PhotoToneAdjustments) => void;
  onChangeCrop: (
    patch: Partial<PhotoCropSettings>,
    transient: boolean
  ) => void;
  onResetCrop: () => void;
  onResetAll: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onDone: () => void;
}

const TONE_SLIDERS: readonly {
  key: keyof PhotoToneAdjustments;
  label: string;
  minLabel: string;
  maxLabel: string;
}[] = [
  {
    key: "brightness",
    label: "Brightness",
    minLabel: "Darker",
    maxLabel: "Brighter",
  },
  {
    key: "contrast",
    label: "Contrast",
    minLabel: "Soft",
    maxLabel: "Crisp",
  },
  {
    key: "saturation",
    label: "Saturation",
    minLabel: "B&W",
    maxLabel: "Vivid",
  },
  {
    key: "warmth",
    label: "Warmth",
    minLabel: "Cool",
    maxLabel: "Warm",
  },
] as const;

function formatSignedValue(val: number): string {
  if (val > 0) return `+${val}`;
  return `${val}`;
}

export function PhotoEditControls({
  photoIndex,
  editState,
  canUndo,
  canRedo,
  onBeginInteraction,
  onCommitInteraction,
  onSelectPreset,
  onSelectEffect,
  onChangeEffectIntensity,
  onChangeAdjustment,
  onResetSingleAdjustment,
  onChangeCrop,
  onResetCrop,
  onResetAll,
  onUndo,
  onRedo,
  onDone,
}: PhotoEditControlsProps) {
  const [filterCategory, setFilterCategory] = useState<
    FilterCategoryId | "all"
  >("essential");
  const [effectCategory, setEffectCategory] =
    useState<CameraEffectCategoryId>("lens");

  const cropModified = !isDefaultCrop(editState.crop);
  const anyEdits = !isDefaultPhotoEdit(editState);
  const activeEffectId: CameraEffectId = editState.effectId ?? "none";
  const activeEffectDef = getCameraEffectDefinition(activeEffectId);
  const safeEffectIntensity = sanitizeEffectIntensity(
    editState.effectIntensity
  );

  const visiblePresets =
    filterCategory === "all"
      ? FILTER_PRESETS
      : FILTER_PRESETS.filter((p) => p.category === filterCategory);

  const visibleEffects = CAMERA_EFFECT_DEFINITIONS.filter(
    (item) => item.id === "none" || item.category === effectCategory
  );

  return (
    <section
      aria-label={`Adjustments and filters for Shot ${photoIndex + 1}`}
      className="space-y-5 rounded-3xl border border-[#f2d6e0] bg-white/85 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-xl text-[#654c55]">
            Shot {photoIndex + 1} Studio
          </h2>
          <p className="text-xs text-[#9c7b87]">
            Non-destructive filters, tone &amp; crop
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Undo edit"
            className="rounded-full border border-[#edd0dc] bg-[#fff8fa] px-2.5 py-1 text-[11px] font-medium text-[#755762] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ↶
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            aria-label="Redo edit"
            className="rounded-full border border-[#edd0dc] bg-[#fff8fa] px-2.5 py-1 text-[11px] font-medium text-[#755762] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ↷
          </button>
        </div>
      </div>

      {/* 1. Filter Presets */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
            Filter Presets ({FILTER_PRESETS.length})
          </span>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Filter preset categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filterCategory === "all"}
            onClick={() => setFilterCategory("all")}
            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
              filterCategory === "all"
                ? "border-[#d994ad] bg-[#d994ad] text-white"
                : "border-[#eed6e0] bg-[#fff8fa] text-[#7c5e69] hover:border-[#dfb6c7]"
            }`}
          >
            All
          </button>
          {FILTER_CATEGORIES.map((cat) => {
            const selected = filterCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilterCategory(cat.id)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  selected
                    ? "border-[#d994ad] bg-[#d994ad] text-white"
                    : "border-[#eed6e0] bg-[#fff8fa] text-[#7c5e69] hover:border-[#dfb6c7]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Filter presets"
          className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3"
        >
          {visiblePresets.map((preset) => {
            const active = editState.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPreset(preset.id)}
                className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition ${
                  active
                    ? "border-[#d994ad] bg-[#fef1f6] ring-2 ring-[#f3cddc]"
                    : "border-[#f0d6e0] bg-[#fffafb] hover:border-[#e2b5c7] hover:bg-[#fdf2f6]"
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ background: preset.swatchGradient }}
                  className="h-7 w-7 shrink-0 rounded-full border border-white shadow-xs"
                />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-[#654c55]">
                    {preset.name}
                  </span>
                  <span className="block truncate text-[10px] text-[#987b85]">
                    {preset.tagline}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1b. Lens, Retro & Creative FX */}
      <div className="space-y-3 rounded-2xl border border-[#f3dce5] bg-[#fff9fb] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
            Creative &amp; Lens FX
          </span>
          {activeEffectId !== "none" ? (
            <button
              type="button"
              onClick={() => onSelectEffect("none")}
              aria-label="Remove effect"
              className="rounded-full border border-[#ebd0db] bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#9c6076] transition hover:bg-[#fcecf2]"
            >
              Remove FX
            </button>
          ) : null}
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Creative effect categories"
        >
          {CAMERA_EFFECT_CATEGORY_TABS.map((cat) => {
            const selected = effectCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setEffectCategory(cat.id)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  selected
                    ? "border-[#d994ad] bg-[#d994ad] text-white"
                    : "border-[#eed6e0] bg-white text-[#7c5e69] hover:border-[#dfb6c7]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Creative and lens effects"
          className="grid max-h-44 grid-cols-2 gap-1.5 overflow-y-auto pr-1"
        >
          {visibleEffects.map((effect) => {
            const active = activeEffectId === effect.id;
            return (
              <button
                key={effect.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectEffect(effect.id)}
                className={`flex flex-col items-start gap-0.5 rounded-xl border px-2.5 py-2 text-left transition ${
                  active
                    ? "border-[#d994ad] bg-[#fef1f6] ring-1 ring-[#f3cddc]"
                    : "border-[#f0d6e0] bg-white hover:border-[#e2b5c7]"
                }`}
              >
                <span className="text-xs font-semibold text-[#654c55]">
                  {effect.name}
                </span>
                <span className="line-clamp-1 text-[10px] text-[#987b85]">
                  {effect.description}
                </span>
              </button>
            );
          })}
        </div>

        {activeEffectDef.supportsIntensity ? (
          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label
                htmlFor="photo-effect-intensity"
                className="font-medium text-[#6e515c]"
              >
                Effect Intensity
              </label>
              <span className="font-semibold tabular-nums text-[#7b5865]">
                {safeEffectIntensity}%
              </span>
            </div>
            <input
              id="photo-effect-intensity"
              type="range"
              min={EFFECT_INTENSITY_LIMITS.min}
              max={EFFECT_INTENSITY_LIMITS.max}
              step={EFFECT_INTENSITY_LIMITS.step}
              value={safeEffectIntensity}
              onPointerDown={onBeginInteraction}
              onPointerUp={onCommitInteraction}
              onPointerCancel={onCommitInteraction}
              onBlur={onCommitInteraction}
              onChange={(e) =>
                onChangeEffectIntensity(Number(e.target.value), false)
              }
              className="h-2 w-full cursor-pointer accent-[#d994ad]"
            />
          </div>
        ) : null}
      </div>

      {/* 2. Tone & Warmth Sliders */}
      <div className="space-y-3.5 rounded-2xl border border-[#f3dce5] bg-[#fff9fb] p-3.5">
        <span className="block text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
          Fine-Tune Light &amp; Color
        </span>

        {TONE_SLIDERS.map(({ key, label }) => {
          const val = editState.adjustments[key];
          const isModified = val !== 0;
          const sliderId = `photo-tone-${key}`;

          return (
            <div key={key}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor={sliderId}
                  className="text-xs font-medium text-[#6e515c]"
                >
                  {label}
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold tabular-nums text-[#7b5865]">
                    {formatSignedValue(val)}
                  </span>
                  {isModified && (
                    <button
                      type="button"
                      onClick={() => onResetSingleAdjustment(key)}
                      aria-label={`Reset ${label}`}
                      className="rounded-full border border-[#ebd0db] bg-white px-2 py-0.5 text-[10px] font-medium text-[#9c6076] transition hover:bg-[#fcecf2]"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <input
                id={sliderId}
                type="range"
                min={ADJUSTMENT_LIMITS.min}
                max={ADJUSTMENT_LIMITS.max}
                step={ADJUSTMENT_LIMITS.step}
                value={val}
                onPointerDown={onBeginInteraction}
                onPointerUp={onCommitInteraction}
                onPointerCancel={onCommitInteraction}
                onBlur={onCommitInteraction}
                onChange={(e) =>
                  onChangeAdjustment(key, Number(e.target.value), false)
                }
                className="h-2 w-full cursor-pointer accent-[#d994ad]"
              />
            </div>
          );
        })}
      </div>

      {/* 3. Crop & Reposition Controls */}
      <div className="space-y-3 rounded-2xl border border-[#f3dce5] bg-[#fff9fb] p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
            Crop &amp; Reframe
          </span>
          {cropModified && (
            <button
              type="button"
              onClick={onResetCrop}
              className="rounded-full border border-[#ebd0db] bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#9c6076] transition hover:bg-[#fcecf2]"
            >
              Reset Crop
            </button>
          )}
        </div>

        {/* Zoom */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="photo-crop-zoom"
              className="text-xs font-medium text-[#6e515c]"
            >
              Zoom
            </label>
            <span className="text-xs font-semibold tabular-nums text-[#7b5865]">
              {editState.crop.zoom.toFixed(2)}×
            </span>
          </div>
          <input
            id="photo-crop-zoom"
            type="range"
            min={CROP_ZOOM_LIMITS.min}
            max={CROP_ZOOM_LIMITS.max}
            step={CROP_ZOOM_LIMITS.step}
            value={editState.crop.zoom}
            onPointerDown={onBeginInteraction}
            onPointerUp={onCommitInteraction}
            onPointerCancel={onCommitInteraction}
            onBlur={onCommitInteraction}
            onChange={(e) =>
              onChangeCrop({ zoom: Number(e.target.value) }, false)
            }
            className="h-2 w-full cursor-pointer accent-[#d994ad]"
          />
        </div>

        {/* Horizontal & Vertical Pan */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="photo-crop-pan-x"
                className="text-[11px] font-medium text-[#7b5d68]"
              >
                Horizontal
              </label>
              <span className="text-[11px] font-semibold tabular-nums text-[#7b5865]">
                {formatSignedValue(Math.round(editState.crop.panX * 100))}%
              </span>
            </div>
            <input
              id="photo-crop-pan-x"
              type="range"
              min={CROP_PAN_LIMITS.min}
              max={CROP_PAN_LIMITS.max}
              step={CROP_PAN_LIMITS.step}
              value={editState.crop.panX}
              onPointerDown={onBeginInteraction}
              onPointerUp={onCommitInteraction}
              onPointerCancel={onCommitInteraction}
              onBlur={onCommitInteraction}
              onChange={(e) =>
                onChangeCrop({ panX: Number(e.target.value) }, false)
              }
              className="h-2 w-full cursor-pointer accent-[#d994ad]"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="photo-crop-pan-y"
                className="text-[11px] font-medium text-[#7b5d68]"
              >
                Vertical
              </label>
              <span className="text-[11px] font-semibold tabular-nums text-[#7b5865]">
                {formatSignedValue(Math.round(editState.crop.panY * 100))}%
              </span>
            </div>
            <input
              id="photo-crop-pan-y"
              type="range"
              min={CROP_PAN_LIMITS.min}
              max={CROP_PAN_LIMITS.max}
              step={CROP_PAN_LIMITS.step}
              value={editState.crop.panY}
              onPointerDown={onBeginInteraction}
              onPointerUp={onCommitInteraction}
              onPointerCancel={onCommitInteraction}
              onBlur={onCommitInteraction}
              onChange={(e) =>
                onChangeCrop({ panY: Number(e.target.value) }, false)
              }
              className="h-2 w-full cursor-pointer accent-[#d994ad]"
            />
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-2.5 pt-1">
        <button
          type="button"
          disabled={!anyEdits}
          onClick={onResetAll}
          className="min-h-10 rounded-full border border-[#edd0dc] bg-white px-5 py-2 text-xs font-medium text-[#9c6076] transition hover:bg-[#fdf0f4] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Reset Photo
        </button>

        <button
          type="button"
          onClick={onDone}
          className="min-h-10 flex-1 rounded-full bg-[#d994ad] px-6 py-2 text-xs font-semibold tracking-wide text-white shadow-md shadow-[#e8c4d1]/60 transition hover:bg-[#c77d99]"
        >
          Apply &amp; View Strip ✓
        </button>
      </div>
    </section>
  );
}
