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
  getFilterPresetDefinition,
} from "@/lib/photo-edit-engine";
import {
  EFFECT_INTENSITY_LIMITS,
  type CameraEffectCategoryId,
  type CameraEffectId,
} from "@/types/effects";
import type { FilterCategoryId, FilterPresetId } from "@/types/photo-edit";

export interface CameraEffectsPanelProps {
  filterPreset: FilterPresetId;
  effectId: CameraEffectId;
  effectIntensity: number;
  disabled?: boolean;
  onSelectFilterPreset: (presetId: FilterPresetId) => void;
  onSelectEffect: (effectId: CameraEffectId) => void;
  onChangeEffectIntensity: (intensity: number) => void;
  onResetAll: () => void;
}

export function CameraEffectsPanel({
  filterPreset,
  effectId,
  effectIntensity,
  disabled = false,
  onSelectFilterPreset,
  onSelectEffect,
  onChangeEffectIntensity,
  onResetAll,
}: CameraEffectsPanelProps) {
  const [section, setSection] = useState<"filters" | "effects">("filters");
  const [filterCategory, setFilterCategory] =
    useState<FilterCategoryId>("essential");
  const [effectCategory, setEffectCategory] =
    useState<CameraEffectCategoryId>("lens");

  const activePresetDef = getFilterPresetDefinition(filterPreset);
  const activeEffectDef = getCameraEffectDefinition(effectId);
  const safeIntensity = sanitizeEffectIntensity(effectIntensity);
  const hasAnyActive = filterPreset !== "natural" || effectId !== "none";

  const visibleFilters = FILTER_PRESETS.filter(
    (item) => item.category === filterCategory
  );
  const visibleEffects = CAMERA_EFFECT_DEFINITIONS.filter(
    (item) => item.id === "none" || item.category === effectCategory
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-full border border-[#edd5df] bg-[#fff5f8] p-1"
          role="tablist"
          aria-label="Camera filters or creative effects"
        >
          <button
            type="button"
            role="tab"
            aria-selected={section === "filters"}
            onClick={() => setSection("filters")}
            disabled={disabled}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              section === "filters"
                ? "bg-[#d58ba5] text-white shadow-sm"
                : "text-[#7a5d67] hover:text-[#5c434c]"
            }`}
          >
            Color Filters ({FILTER_PRESETS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === "effects"}
            onClick={() => setSection("effects")}
            disabled={disabled}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              section === "effects"
                ? "bg-[#d58ba5] text-white shadow-sm"
                : "text-[#7a5d67] hover:text-[#5c434c]"
            }`}
          >
            Lens &amp; FX ({CAMERA_EFFECT_DEFINITIONS.length - 1})
          </button>
        </div>

        {hasAnyActive ? (
          <button
            type="button"
            onClick={onResetAll}
            disabled={disabled}
            aria-label="Reset camera filter and effect"
            className="rounded-full border border-[#e9c8d5] bg-[#fff5f8] px-3 py-1 text-[11px] font-medium text-[#7a5d67] transition hover:border-[#d58ba5] hover:text-[#5c434c] disabled:opacity-50"
          >
            Clear Look
          </button>
        ) : null}
      </div>

      {/* Active look summary */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#f2dce5] bg-[#fff8fa] px-3 py-2 text-[11px] text-[#7a5d67]">
        <span className="font-medium text-[#5c434c]">Active:</span>
        <span className="rounded-full bg-[#ffeaf1] px-2.5 py-0.5 font-medium text-[#654c55]">
          {activePresetDef.name}
        </span>
        {effectId !== "none" ? (
          <span className="rounded-full bg-[#f8dce7] px-2.5 py-0.5 font-medium text-[#5c434c]">
            + {activeEffectDef.name} ({safeIntensity}%)
          </span>
        ) : null}
      </div>

      {section === "filters" ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter categories">
            {FILTER_CATEGORIES.map((cat) => {
              const selected = filterCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilterCategory(cat.id)}
                  disabled={disabled}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                    selected
                      ? "border-[#d58ba5] bg-[#d58ba5] text-white"
                      : "border-[#eed8e1] bg-white text-[#7a5d67] hover:border-[#dfb8c8]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="grid max-h-60 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
            {visibleFilters.map((preset) => {
              const selected = filterPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectFilterPreset(preset.id)}
                  disabled={disabled}
                  aria-pressed={selected}
                  aria-label={`${preset.name} filter`}
                  className={`group flex flex-col items-start gap-1.5 rounded-2xl border p-2.5 text-left transition ${
                    selected
                      ? "border-[#c77d99] bg-[#fff0f6] shadow-sm ring-1 ring-[#d58ba5]/40"
                      : "border-[#f0dce4] bg-white/90 hover:border-[#dfb8c8] hover:bg-[#fff8fa]"
                  } disabled:opacity-50`}
                >
                  <span
                    aria-hidden="true"
                    className="h-6 w-full rounded-xl border border-black/5 shadow-inner"
                    style={{ background: preset.swatchGradient }}
                  />
                  <span className="text-xs font-semibold text-[#5c434c]">
                    {preset.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Effect categories">
            {CAMERA_EFFECT_CATEGORY_TABS.map((cat) => {
              const selected = effectCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setEffectCategory(cat.id)}
                  disabled={disabled}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                    selected
                      ? "border-[#d58ba5] bg-[#d58ba5] text-white"
                      : "border-[#eed8e1] bg-white text-[#7a5d67] hover:border-[#dfb8c8]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="grid max-h-52 grid-cols-2 gap-2 overflow-y-auto pr-1">
            {visibleEffects.map((effect) => {
              const selected = effectId === effect.id;
              return (
                <button
                  key={effect.id}
                  type="button"
                  onClick={() => onSelectEffect(effect.id)}
                  disabled={disabled}
                  aria-pressed={selected}
                  aria-label={`${effect.name} camera effect`}
                  className={`flex flex-col items-start gap-0.5 rounded-2xl border px-3 py-2 text-left transition ${
                    selected
                      ? "border-[#c77d99] bg-[#fff0f6] shadow-sm ring-1 ring-[#d58ba5]/40"
                      : "border-[#f0dce4] bg-white/90 hover:border-[#dfb8c8] hover:bg-[#fff8fa]"
                  } disabled:opacity-50`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-[#5c434c]">
                      {effect.name}
                    </span>
                    {effect.liveTemporalOnly ? (
                      <span className="rounded-full bg-[#ffe8f0] px-1.5 py-0.5 text-[9px] font-medium text-[#9f5c76]">
                        Live
                      </span>
                    ) : null}
                  </div>
                  <span className="line-clamp-1 text-[10px] text-[#8a6d77]">
                    {effect.description}
                  </span>
                </button>
              );
            })}
          </div>

          {activeEffectDef.supportsIntensity ? (
            <div className="rounded-2xl border border-[#f2dce5] bg-[#fff8fa] p-3">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label
                  htmlFor="camera-effect-intensity"
                  className="font-medium text-[#5c434c]"
                >
                  Effect Intensity
                </label>
                <span className="font-semibold text-[#b86e8a]">
                  {safeIntensity}%
                </span>
              </div>
              <input
                id="camera-effect-intensity"
                type="range"
                min={EFFECT_INTENSITY_LIMITS.min}
                max={EFFECT_INTENSITY_LIMITS.max}
                step={EFFECT_INTENSITY_LIMITS.step}
                value={safeIntensity}
                disabled={disabled}
                onChange={(e) => onChangeEffectIntensity(Number(e.target.value))}
                aria-label="Camera effect intensity"
                className="h-2 w-full cursor-pointer accent-[#d58ba5]"
              />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
