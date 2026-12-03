"use client";

import {
  TEXT_COLOR_SWATCHES,
  TEXT_FONT_OPTIONS,
  TEXT_PRESETS,
} from "@/lib/text/presets";
import {
  addTextLayerToScope,
  applyPresetToTextLayer,
  beginTextInteraction,
  clearTextLayersInScope,
  commitTextInteraction,
  deleteTextLayer,
  duplicateTextLayer,
  reorderTextLayer,
  selectTextLayer,
  updateTextLayer,
  updateTextLayerStyle,
} from "@/lib/text-store";
import type { CapturedPhoto } from "@/types/photo-booth";
import {
  TEXT_CURVE_LIMITS,
  TEXT_LETTER_SPACING_LIMITS,
  TEXT_LINE_HEIGHT_LIMITS,
  TEXT_OPACITY_LIMITS,
  TEXT_ROTATION_LIMITS,
  TEXT_SIZE_LIMITS,
  type PlacedTextLayer,
  type TextCurveMode,
  type TextFontFamilyId,
  type TextLayerStyle,
  type TextPresetId,
  type TextTargetScope,
} from "@/types/text";

export interface TextStudioPanelProps {
  scope: TextTargetScope;
  availablePhotos: readonly CapturedPhoto[];
  layers: readonly PlacedTextLayer[];
  selectedLayerId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  onChangeScope: (scope: TextTargetScope) => void;
  onUndo: () => void;
  onRedo: () => void;
}

export function TextStudioPanel({
  scope,
  availablePhotos,
  layers,
  selectedLayerId,
  canUndo,
  canRedo,
  onChangeScope,
  onUndo,
  onRedo,
}: TextStudioPanelProps) {
  const selectedLayer =
    selectedLayerId !== null
      ? (layers.find((l) => l.id === selectedLayerId) ?? null)
      : null;

  const selectedIndex = selectedLayer
    ? layers.findIndex((l) => l.id === selectedLayer.id)
    : -1;

  const handlePresetClick = (presetId: TextPresetId) => {
    if (selectedLayer) {
      applyPresetToTextLayer(scope, selectedLayer.id, presetId);
    } else {
      addTextLayerToScope(scope, presetId);
    }
  };

  return (
    <section
      aria-label="Text and typography studio"
      className="space-y-4 rounded-3xl border border-[#f2d6e0] bg-white/85 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      {/* Header + Undo/Redo */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl text-[#654c55]">
            Typography Studio
          </h2>
          <p className="text-xs text-[#9c7b87]">
            Captions, Y2K titles, retro stamps, meme text &amp; curved arcs
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Undo text change"
            title="Undo (Ctrl+Z)"
            className="rounded-full border border-[#edd0dc] bg-[#fff8fa] px-2.5 py-1 text-xs font-medium text-[#6f515c] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ↶
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            aria-label="Redo text change"
            title="Redo (Ctrl+Y)"
            className="rounded-full border border-[#edd0dc] bg-[#fff8fa] px-2.5 py-1 text-xs font-medium text-[#6f515c] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ↷
          </button>
          {layers.length > 0 && (
            <button
              type="button"
              onClick={() => clearTextLayersInScope(scope)}
              className="rounded-full border border-[#edd0dc] bg-white px-2.5 py-1 text-[11px] font-medium text-[#9c6076] transition hover:bg-[#fdf0f4]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Placement Target Switcher */}
      <div className="rounded-2xl border border-[#f2dbe4] bg-[#fff9fb] p-3">
        <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-[#a78290]">
          Text Target
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={scope.kind === "composition"}
            onClick={() => onChangeScope({ kind: "composition" })}
            className={`min-h-8 rounded-full border px-3 py-1 text-xs font-medium transition ${
              scope.kind === "composition"
                ? "border-[#d994ad] bg-[#d994ad] text-white shadow-2xs"
                : "border-[#edd0dc] bg-white text-[#755762] hover:bg-[#fcecf2]"
            }`}
          >
            Full Strip / Grid
          </button>

          {availablePhotos.map((photo, idx) => {
            const isTarget =
              scope.kind === "photo" && scope.photoId === photo.id;
            return (
              <button
                key={photo.id}
                type="button"
                aria-pressed={isTarget}
                onClick={() =>
                  onChangeScope({ kind: "photo", photoId: photo.id })
                }
                className={`min-h-8 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  isTarget
                    ? "border-[#d994ad] bg-[#d994ad] text-white shadow-2xs"
                    : "border-[#edd0dc] bg-white text-[#755762] hover:bg-[#fcecf2]"
                }`}
              >
                Shot {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Text Layer + Existing Layers Pills */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#a78290]">
            Text Layers ({layers.length})
          </span>
          <button
            type="button"
            onClick={() => addTextLayerToScope(scope, "coquette-caption")}
            className="min-h-8 rounded-full bg-[#d994ad] px-4 py-1 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#c77d99]"
          >
            + Add Text
          </button>
        </div>

        {layers.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {layers.map((layer, idx) => {
              const active = layer.id === selectedLayerId;
              const previewText = layer.text.trim() || `Layer ${idx + 1}`;
              return (
                <button
                  key={layer.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectTextLayer(scope, layer.id)}
                  className={`max-w-[170px] truncate rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-[#d994ad] bg-[#fef1f6] text-[#654c55] ring-2 ring-[#f3cddc]"
                      : "border-[#eed3de] bg-[#fffafb] text-[#7c5d69] hover:bg-[#fcecf2]"
                  }`}
                >
                  {idx + 1}. {previewText}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Typography Presets */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#a78290]">
            {selectedLayer ? "Apply Style Preset" : "Quick-Add Style Presets"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {TEXT_PRESETS.map((preset) => {
            const active = selectedLayer?.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset.id)}
                className={`rounded-2xl border p-2.5 text-left transition ${
                  active
                    ? "border-[#d994ad] bg-[#fef1f6] ring-2 ring-[#f3cddc]"
                    : "border-[#f0d6e0] bg-[#fffafb] hover:border-[#e2b5c7] hover:bg-[#fdf2f6]"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    style={{
                      backgroundColor: preset.badgeBg,
                      color: preset.badgeText,
                    }}
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  >
                    {preset.name}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-1 text-[11px] text-[#8d6e79]">
                  {preset.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Text Layer Inspector */}
      {selectedLayer && (
        <div
          aria-label="Selected text layer properties"
          className="space-y-4 rounded-2xl border border-[#e7b5c8] bg-[#fef6f9] p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#654c55]">
              Layer {selectedIndex + 1} of {layers.length}
            </span>
            <button
              type="button"
              onClick={() => selectTextLayer(scope, null)}
              className="rounded-full border border-[#e8c6d4] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#7c5c68] hover:bg-[#fcecf2]"
            >
              Deselect
            </button>
          </div>

          {/* Text Content */}
          <div>
            <label
              htmlFor="text-layer-content"
              className="mb-1 block text-[11px] font-medium text-[#755762]"
            >
              Text Content
            </label>
            <textarea
              id="text-layer-content"
              rows={2}
              value={selectedLayer.text}
              onFocus={() => beginTextInteraction(scope)}
              onBlur={() => commitTextInteraction(scope)}
              onChange={(e) =>
                updateTextLayer(
                  scope,
                  selectedLayer.id,
                  { text: e.target.value },
                  { transient: true }
                )
              }
              placeholder="Type your caption..."
              className="w-full rounded-2xl border border-[#e8c6d4] bg-white px-3.5 py-2 text-xs text-[#654c55] outline-none transition focus:border-[#d994ad] focus:ring-2 focus:ring-[#f4d4e0]"
            />
          </div>

          {/* Font Family & Weight */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="text-font-family"
                className="mb-1 block text-[11px] font-medium text-[#755762]"
              >
                Font
              </label>
              <select
                id="text-font-family"
                value={selectedLayer.style.fontFamily}
                onChange={(e) =>
                  updateTextLayerStyle(scope, selectedLayer.id, {
                    fontFamily: e.target.value as TextFontFamilyId,
                  })
                }
                className="min-h-8 w-full rounded-full border border-[#e8c6d4] bg-white px-3 py-1 text-xs text-[#654c55] outline-none focus:border-[#d994ad]"
              >
                {TEXT_FONT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="text-font-weight"
                className="mb-1 block text-[11px] font-medium text-[#755762]"
              >
                Weight
              </label>
              <select
                id="text-font-weight"
                value={selectedLayer.style.fontWeight}
                onChange={(e) =>
                  updateTextLayerStyle(scope, selectedLayer.id, {
                    fontWeight: Number(
                      e.target.value
                    ) as TextLayerStyle["fontWeight"],
                  })
                }
                className="min-h-8 w-full rounded-full border border-[#e8c6d4] bg-white px-3 py-1 text-xs text-[#654c55] outline-none focus:border-[#d994ad]"
              >
                <option value={400}>Regular (400)</option>
                <option value={500}>Medium (500)</option>
                <option value={600}>Semibold (600)</option>
                <option value={700}>Bold (700)</option>
                <option value={800}>Extra Bold (800)</option>
              </select>
            </div>
          </div>

          {/* Alignment + Italic / Uppercase */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Text alignment"
              className="inline-flex rounded-full border border-[#e8c6d4] bg-white p-0.5"
            >
              {(["left", "center", "right"] as const).map((align) => (
                <button
                  key={align}
                  type="button"
                  aria-pressed={selectedLayer.style.align === align}
                  onClick={() =>
                    updateTextLayerStyle(scope, selectedLayer.id, { align })
                  }
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                    selectedLayer.style.align === align
                      ? "bg-[#d994ad] text-white"
                      : "text-[#755762] hover:bg-[#fcecf2]"
                  }`}
                >
                  {align}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={selectedLayer.style.italic}
                onClick={() =>
                  updateTextLayerStyle(scope, selectedLayer.id, {
                    italic: !selectedLayer.style.italic,
                  })
                }
                className={`rounded-full border px-2.5 py-1 text-[11px] italic transition ${
                  selectedLayer.style.italic
                    ? "border-[#d994ad] bg-[#d994ad] text-white"
                    : "border-[#e8c6d4] bg-white text-[#755762]"
                }`}
              >
                Italic
              </button>
              <button
                type="button"
                aria-pressed={selectedLayer.style.uppercase}
                onClick={() =>
                  updateTextLayerStyle(scope, selectedLayer.id, {
                    uppercase: !selectedLayer.style.uppercase,
                  })
                }
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  selectedLayer.style.uppercase
                    ? "border-[#d994ad] bg-[#d994ad] text-white"
                    : "border-[#e8c6d4] bg-white text-[#755762]"
                }`}
              >
                AA
              </button>
            </div>
          </div>

          {/* Text Color */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#755762]">
                Text Color
              </span>
              <span className="font-mono text-[10px] uppercase text-[#987b85]">
                {selectedLayer.style.color}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {TEXT_COLOR_SWATCHES.map((swatch) => {
                const active =
                  selectedLayer.style.color.toLowerCase() ===
                  swatch.value.toLowerCase();
                return (
                  <button
                    key={swatch.value}
                    type="button"
                    aria-label={`Text color ${swatch.name}`}
                    aria-pressed={active}
                    onClick={() =>
                      updateTextLayerStyle(scope, selectedLayer.id, {
                        color: swatch.value,
                      })
                    }
                    style={{ backgroundColor: swatch.value }}
                    className={`h-6 w-6 rounded-full border transition ${
                      active
                        ? "scale-110 border-[#654c55] ring-2 ring-[#d994ad]"
                        : "border-[#dfc1cd]"
                    }`}
                  />
                );
              })}

              <label className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border border-[#e8c6d4] bg-white px-2 text-[10px] font-medium text-[#755762]">
                <input
                  type="color"
                  aria-label="Custom text color"
                  value={selectedLayer.style.color}
                  onChange={(e) =>
                    updateTextLayerStyle(scope, selectedLayer.id, {
                      color: e.target.value,
                    })
                  }
                  className="h-3.5 w-3.5 cursor-pointer border-0 bg-transparent p-0"
                />
                <span>Custom</span>
              </label>
            </div>
          </div>

          {/* Size, Rotation, Letter Spacing, Line Height, Opacity */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <label htmlFor="txt-size" className="font-medium text-[#755762]">
                  Size
                </label>
                <span className="tabular-nums text-[#755762]">
                  {selectedLayer.style.fontSize}
                </span>
              </div>
              <input
                id="txt-size"
                type="range"
                min={TEXT_SIZE_LIMITS.min}
                max={TEXT_SIZE_LIMITS.max}
                step={TEXT_SIZE_LIMITS.step}
                value={selectedLayer.style.fontSize}
                onPointerDown={() => beginTextInteraction(scope)}
                onPointerUp={() => commitTextInteraction(scope)}
                onPointerCancel={() => commitTextInteraction(scope)}
                onBlur={() => commitTextInteraction(scope)}
                onChange={(e) =>
                  updateTextLayerStyle(scope, selectedLayer.id, {
                    fontSize: Number(e.target.value),
                  })
                }
                className="h-2 w-full cursor-pointer accent-[#d994ad]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <label
                  htmlFor="txt-rotation"
                  className="font-medium text-[#755762]"
                >
                  Rotation
                </label>
                <span className="tabular-nums text-[#755762]">
                  {Math.round(selectedLayer.rotation)}°
                </span>
              </div>
              <input
                id="txt-rotation"
                type="range"
                min={TEXT_ROTATION_LIMITS.min}
                max={TEXT_ROTATION_LIMITS.max}
                step={TEXT_ROTATION_LIMITS.step}
                value={selectedLayer.rotation}
                onPointerDown={() => beginTextInteraction(scope)}
                onPointerUp={() => commitTextInteraction(scope)}
                onPointerCancel={() => commitTextInteraction(scope)}
                onBlur={() => commitTextInteraction(scope)}
                onChange={(e) =>
                  updateTextLayer(scope, selectedLayer.id, {
                    rotation: Number(e.target.value),
                  })
                }
                className="h-2 w-full cursor-pointer accent-[#d994ad]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <label
                  htmlFor="txt-letter-spacing"
                  className="font-medium text-[#755762]"
                >
                  Letter Spacing
                </label>
                <span className="tabular-nums text-[#755762]">
                  {selectedLayer.style.letterSpacing}
                </span>
              </div>
              <input
                id="txt-letter-spacing"
                type="range"
                min={TEXT_LETTER_SPACING_LIMITS.min}
                max={TEXT_LETTER_SPACING_LIMITS.max}
                step={TEXT_LETTER_SPACING_LIMITS.step}
                value={selectedLayer.style.letterSpacing}
                onPointerDown={() => beginTextInteraction(scope)}
                onPointerUp={() => commitTextInteraction(scope)}
                onPointerCancel={() => commitTextInteraction(scope)}
                onBlur={() => commitTextInteraction(scope)}
                onChange={(e) =>
                  updateTextLayerStyle(scope, selectedLayer.id, {
                    letterSpacing: Number(e.target.value),
                  })
                }
                className="h-2 w-full cursor-pointer accent-[#d994ad]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <label
                  htmlFor="txt-line-height"
                  className="font-medium text-[#755762]"
                >
                  Line Height
                </label>
                <span className="tabular-nums text-[#755762]">
                  {selectedLayer.style.lineHeight.toFixed(2)}
                </span>
              </div>
              <input
                id="txt-line-height"
                type="range"
                min={TEXT_LINE_HEIGHT_LIMITS.min}
                max={TEXT_LINE_HEIGHT_LIMITS.max}
                step={TEXT_LINE_HEIGHT_LIMITS.step}
                value={selectedLayer.style.lineHeight}
                onPointerDown={() => beginTextInteraction(scope)}
                onPointerUp={() => commitTextInteraction(scope)}
                onPointerCancel={() => commitTextInteraction(scope)}
                onBlur={() => commitTextInteraction(scope)}
                onChange={(e) =>
                  updateTextLayerStyle(scope, selectedLayer.id, {
                    lineHeight: Number(e.target.value),
                  })
                }
                className="h-2 w-full cursor-pointer accent-[#d994ad]"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <label
                htmlFor="txt-opacity"
                className="font-medium text-[#755762]"
              >
                Opacity
              </label>
              <span className="tabular-nums text-[#755762]">
                {Math.round(selectedLayer.style.opacity * 100)}%
              </span>
            </div>
            <input
              id="txt-opacity"
              type="range"
              min={TEXT_OPACITY_LIMITS.min}
              max={TEXT_OPACITY_LIMITS.max}
              step={TEXT_OPACITY_LIMITS.step}
              value={selectedLayer.style.opacity}
              onPointerDown={() => beginTextInteraction(scope)}
              onPointerUp={() => commitTextInteraction(scope)}
              onPointerCancel={() => commitTextInteraction(scope)}
              onBlur={() => commitTextInteraction(scope)}
              onChange={(e) =>
                updateTextLayerStyle(scope, selectedLayer.id, {
                  opacity: Number(e.target.value),
                })
              }
              className="h-2 w-full cursor-pointer accent-[#d994ad]"
            />
          </div>

          {/* Outline, Shadow, Background Pill, Curve */}
          <div className="space-y-2.5 rounded-2xl border border-[#f0d5df] bg-white p-3">
            {/* Outline Toggle */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#654c55]">
                Outline / Stroke
              </span>
              <div className="flex items-center gap-2">
                {selectedLayer.style.strokeEnabled && (
                  <>
                    <input
                      type="color"
                      aria-label="Outline color"
                      value={selectedLayer.style.strokeColor}
                      onChange={(e) =>
                        updateTextLayerStyle(scope, selectedLayer.id, {
                          strokeColor: e.target.value,
                        })
                      }
                      className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <input
                      type="range"
                      aria-label="Outline width"
                      min={1}
                      max={16}
                      step={1}
                      value={selectedLayer.style.strokeWidth}
                      onChange={(e) =>
                        updateTextLayerStyle(scope, selectedLayer.id, {
                          strokeWidth: Number(e.target.value),
                        })
                      }
                      className="h-1.5 w-16 cursor-pointer accent-[#d994ad]"
                    />
                  </>
                )}
                <button
                  type="button"
                  role="switch"
                  aria-checked={selectedLayer.style.strokeEnabled}
                  onClick={() =>
                    updateTextLayerStyle(scope, selectedLayer.id, {
                      strokeEnabled: !selectedLayer.style.strokeEnabled,
                    })
                  }
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
                    selectedLayer.style.strokeEnabled
                      ? "bg-[#d994ad]"
                      : "bg-[#e5ced7]"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                      selectedLayer.style.strokeEnabled
                        ? "translate-x-4.5"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Drop Shadow Toggle */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#654c55]">
                Drop Shadow
              </span>
              <div className="flex items-center gap-2">
                {selectedLayer.style.shadowEnabled && (
                  <input
                    type="range"
                    aria-label="Shadow blur"
                    min={2}
                    max={30}
                    step={2}
                    value={selectedLayer.style.shadowBlur}
                    onChange={(e) =>
                      updateTextLayerStyle(scope, selectedLayer.id, {
                        shadowBlur: Number(e.target.value),
                      })
                    }
                    className="h-1.5 w-16 cursor-pointer accent-[#d994ad]"
                  />
                )}
                <button
                  type="button"
                  role="switch"
                  aria-checked={selectedLayer.style.shadowEnabled}
                  onClick={() =>
                    updateTextLayerStyle(scope, selectedLayer.id, {
                      shadowEnabled: !selectedLayer.style.shadowEnabled,
                    })
                  }
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
                    selectedLayer.style.shadowEnabled
                      ? "bg-[#d994ad]"
                      : "bg-[#e5ced7]"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                      selectedLayer.style.shadowEnabled
                        ? "translate-x-4.5"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Background Label Pill */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#654c55]">
                  Background Label
                </span>
                <div className="flex items-center gap-2">
                  {selectedLayer.style.backgroundEnabled && (
                    <input
                      type="color"
                      aria-label="Label background color"
                      value={selectedLayer.style.backgroundColor}
                      onChange={(e) =>
                        updateTextLayerStyle(scope, selectedLayer.id, {
                          backgroundColor: e.target.value,
                        })
                      }
                      className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                  )}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={selectedLayer.style.backgroundEnabled}
                    onClick={() =>
                      updateTextLayerStyle(scope, selectedLayer.id, {
                        backgroundEnabled:
                          !selectedLayer.style.backgroundEnabled,
                      })
                    }
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
                      selectedLayer.style.backgroundEnabled
                        ? "bg-[#d994ad]"
                        : "bg-[#e5ced7]"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                        selectedLayer.style.backgroundEnabled
                          ? "translate-x-4.5"
                          : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {selectedLayer.style.backgroundEnabled && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10px] text-[#8c6c77]">
                      <span>Padding</span>
                      <span>{selectedLayer.style.backgroundPadding}px</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Background padding"
                      min={4}
                      max={36}
                      step={2}
                      value={selectedLayer.style.backgroundPadding}
                      onChange={(e) =>
                        updateTextLayerStyle(scope, selectedLayer.id, {
                          backgroundPadding: Number(e.target.value),
                        })
                      }
                      className="h-1.5 w-full cursor-pointer accent-[#d994ad]"
                    />
                  </div>
                  <div>
                    <div className="mb-0.5 flex justify-between text-[10px] text-[#8c6c77]">
                      <span>Corners</span>
                      <span>
                        {selectedLayer.style.backgroundRadius > 100
                          ? "Pill"
                          : `${selectedLayer.style.backgroundRadius}px`}
                      </span>
                    </div>
                    <input
                      type="range"
                      aria-label="Background corner radius"
                      min={0}
                      max={64}
                      step={2}
                      value={Math.min(64, selectedLayer.style.backgroundRadius)}
                      onChange={(e) =>
                        updateTextLayerStyle(scope, selectedLayer.id, {
                          backgroundRadius: Number(e.target.value),
                        })
                      }
                      className="h-1.5 w-full cursor-pointer accent-[#d994ad]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Curved Text */}
            <div className="space-y-2 border-t border-[#f5e5eb] pt-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#654c55]">
                  Curved Text
                </span>
                <div className="inline-flex rounded-full border border-[#e8c6d4] bg-[#fff9fb] p-0.5">
                  {(
                    [
                      { id: "none", label: "Straight" },
                      { id: "arch-up", label: "Arch ⌒" },
                      { id: "arch-down", label: "Smile ◡" },
                    ] as const satisfies readonly {
                      id: TextCurveMode;
                      label: string;
                    }[]
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      aria-pressed={selectedLayer.style.curveMode === mode.id}
                      onClick={() =>
                        updateTextLayerStyle(scope, selectedLayer.id, {
                          curveMode: mode.id,
                        })
                      }
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition ${
                        selectedLayer.style.curveMode === mode.id
                          ? "bg-[#d994ad] text-white"
                          : "text-[#755762]"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {selectedLayer.style.curveMode !== "none" && (
                <div>
                  <div className="mb-0.5 flex justify-between text-[10px] text-[#8c6c77]">
                    <span>Curve Intensity</span>
                    <span>{selectedLayer.style.curveAmount}%</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Curve intensity"
                    min={TEXT_CURVE_LIMITS.min}
                    max={TEXT_CURVE_LIMITS.max}
                    step={TEXT_CURVE_LIMITS.step}
                    value={selectedLayer.style.curveAmount}
                    onPointerDown={() => beginTextInteraction(scope)}
                    onPointerUp={() => commitTextInteraction(scope)}
                    onPointerCancel={() => commitTextInteraction(scope)}
                    onBlur={() => commitTextInteraction(scope)}
                    onChange={(e) =>
                      updateTextLayerStyle(scope, selectedLayer.id, {
                        curveAmount: Number(e.target.value),
                      })
                    }
                    className="h-1.5 w-full cursor-pointer accent-[#d994ad]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Layer Ordering, Duplicate & Delete */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={selectedIndex >= layers.length - 1}
              onClick={() =>
                reorderTextLayer(scope, selectedLayer.id, "forward")
              }
              className="rounded-full border border-[#e6c4d2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#6f515c] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Bring Forward
            </button>
            <button
              type="button"
              disabled={selectedIndex <= 0}
              onClick={() =>
                reorderTextLayer(scope, selectedLayer.id, "backward")
              }
              className="rounded-full border border-[#e6c4d2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#6f515c] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send Backward
            </button>
            <button
              type="button"
              onClick={() => duplicateTextLayer(scope, selectedLayer.id)}
              className="rounded-full border border-[#e6c4d2] bg-white px-2.5 py-1 text-[11px] font-medium text-[#6f515c] transition hover:bg-[#fcecf2]"
            >
              Duplicate
            </button>
            <button
              type="button"
              onClick={() => deleteTextLayer(scope, selectedLayer.id)}
              className="ml-auto rounded-full border border-[#eab7c9] bg-white px-2.5 py-1 text-[11px] font-medium text-[#b5456d] transition hover:bg-[#ffeef4]"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
