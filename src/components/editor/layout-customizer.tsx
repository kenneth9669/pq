"use client";

import {
  BACKGROUND_COLOR_SWATCHES,
  BORDER_COLOR_SWATCHES,
  BORDER_WIDTH_LIMITS,
  CORNER_RADIUS_LIMITS,
  SPACING_LIMITS,
} from "@/lib/layout-engine";
import type { DecorationStyle, LayoutCustomization } from "@/types/layout";

export interface LayoutCustomizerProps {
  customization: LayoutCustomization;
  onChangeSpacing: (spacing: number) => void;
  onChangeCornerRadius: (cornerRadius: number) => void;
  onChangeBackgroundColor: (color: string) => void;
  onChangeBorderEnabled: (enabled: boolean) => void;
  onChangeBorderWidth: (width: number) => void;
  onChangeBorderColor: (color: string) => void;
  onChangeDecoration: (decoration: DecorationStyle) => void;
}

const DECORATION_OPTIONS: readonly { id: DecorationStyle; label: string }[] = [
  { id: "none", label: "Clean" },
  { id: "coquette", label: "Coquette" },
  { id: "minimalist", label: "Minimal" },
  { id: "kawaii", label: "Kawaii" },
  { id: "retro", label: "Retro" },
  { id: "polaroid", label: "Polaroid" },
  { id: "floral", label: "Floral" },
  { id: "hearts", label: "Hearts" },
] as const;

export function LayoutCustomizer({
  customization,
  onChangeSpacing,
  onChangeCornerRadius,
  onChangeBackgroundColor,
  onChangeBorderEnabled,
  onChangeBorderWidth,
  onChangeBorderColor,
  onChangeDecoration,
}: LayoutCustomizerProps) {
  return (
    <section
      aria-label="Customize layout styling"
      className="rounded-3xl border border-[#f2d6e0] bg-white/85 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-xl text-[#654c55]">Customize Frame</h2>
        <span className="text-xs text-[#c78da3]" aria-hidden="true">
          ♡
        </span>
      </div>

      <div className="space-y-5">
        {/* Spacing */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="layout-spacing-range"
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]"
            >
              Photo Spacing
            </label>
            <span className="text-xs font-semibold tabular-nums text-[#7b5865]">
              {customization.spacing}px
            </span>
          </div>
          <input
            id="layout-spacing-range"
            type="range"
            min={SPACING_LIMITS.min}
            max={SPACING_LIMITS.max}
            step={SPACING_LIMITS.step}
            value={customization.spacing}
            onChange={(e) => onChangeSpacing(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-[#d994ad]"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              { label: "None", value: 0 },
              { label: "Tight", value: 14 },
              { label: "Classic", value: 26 },
              { label: "Airy", value: 44 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangeSpacing(preset.value)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  customization.spacing === preset.value
                    ? "border-[#d994ad] bg-[#d994ad] text-white"
                    : "border-[#efd3de] bg-[#fff9fb] text-[#7c5d69] hover:bg-[#fcecf2]"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Corners */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="layout-corners-range"
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]"
            >
              Photo Corners
            </label>
            <span className="text-xs font-semibold tabular-nums text-[#7b5865]">
              {customization.cornerRadius === 0
                ? "Square (0px)"
                : `${customization.cornerRadius}px`}
            </span>
          </div>
          <input
            id="layout-corners-range"
            type="range"
            min={CORNER_RADIUS_LIMITS.min}
            max={CORNER_RADIUS_LIMITS.max}
            step={CORNER_RADIUS_LIMITS.step}
            value={customization.cornerRadius}
            onChange={(e) => onChangeCornerRadius(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-[#d994ad]"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              { label: "Square", value: 0 },
              { label: "Soft", value: 16 },
              { label: "Rounded", value: 32 },
              { label: "Deep", value: 52 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangeCornerRadius(preset.value)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  customization.cornerRadius === preset.value
                    ? "border-[#d994ad] bg-[#d994ad] text-white"
                    : "border-[#efd3de] bg-[#fff9fb] text-[#7c5d69] hover:bg-[#fcecf2]"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Background Color */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
              Background
            </span>
            <span className="font-mono text-[11px] uppercase text-[#987b85]">
              {customization.backgroundColor}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {BACKGROUND_COLOR_SWATCHES.map((swatch) => {
              const active =
                customization.backgroundColor.toLowerCase() ===
                swatch.value.toLowerCase();
              return (
                <button
                  key={swatch.value}
                  type="button"
                  title={swatch.name}
                  aria-label={`Background color ${swatch.name}`}
                  aria-pressed={active}
                  onClick={() => onChangeBackgroundColor(swatch.value)}
                  style={{ backgroundColor: swatch.value }}
                  className={`h-8 w-8 rounded-full border transition ${
                    active
                      ? "scale-110 border-[#654c55] ring-2 ring-[#d994ad]"
                      : "border-[#e2c4d0] hover:scale-105"
                  }`}
                />
              );
            })}

            <label
              title="Custom background color"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#ebd0db] bg-[#fff8fa] px-2.5 text-[11px] font-medium text-[#755762] transition hover:bg-[#fcecf2]"
            >
              <input
                type="color"
                aria-label="Custom background color"
                value={customization.backgroundColor}
                onChange={(e) => onChangeBackgroundColor(e.target.value)}
                className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
              />
              <span>Custom</span>
            </label>
          </div>
        </div>

        {/* Borders */}
        <div className="rounded-2xl border border-[#f2dbe4] bg-[#fff9fb] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
              Photo Borders
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={customization.borderEnabled}
              aria-label="Toggle photo borders"
              onClick={() =>
                onChangeBorderEnabled(!customization.borderEnabled)
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                customization.borderEnabled ? "bg-[#d994ad]" : "bg-[#e5ced7]"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                  customization.borderEnabled
                    ? "translate-x-6"
                    : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {customization.borderEnabled && (
            <div className="mt-3.5 space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="border-width-range"
                    className="text-[11px] font-medium text-[#8c6c77]"
                  >
                    Thickness
                  </label>
                  <span className="text-[11px] font-semibold tabular-nums text-[#755762]">
                    {customization.borderWidth}px
                  </span>
                </div>
                <input
                  id="border-width-range"
                  type="range"
                  min={BORDER_WIDTH_LIMITS.min}
                  max={BORDER_WIDTH_LIMITS.max}
                  step={BORDER_WIDTH_LIMITS.step}
                  value={customization.borderWidth}
                  onChange={(e) => onChangeBorderWidth(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-[#d994ad]"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-[#8c6c77]">
                  Border Color
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {BORDER_COLOR_SWATCHES.map((swatch) => {
                    const active =
                      customization.borderColor.toLowerCase() ===
                      swatch.value.toLowerCase();
                    return (
                      <button
                        key={swatch.value}
                        type="button"
                        title={swatch.name}
                        aria-label={`Border color ${swatch.name}`}
                        aria-pressed={active}
                        onClick={() => onChangeBorderColor(swatch.value)}
                        style={{ backgroundColor: swatch.value }}
                        className={`h-7 w-7 rounded-full border transition ${
                          active
                            ? "scale-110 border-[#654c55] ring-2 ring-[#d994ad]"
                            : "border-[#dfc1cd] hover:scale-105"
                        }`}
                      />
                    );
                  })}

                  <label
                    title="Custom border color"
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-[#ebd0db] bg-white px-2.5 text-[11px] font-medium text-[#755762] transition hover:bg-[#fcecf2]"
                  >
                    <input
                      type="color"
                      aria-label="Custom border color"
                      value={customization.borderColor}
                      onChange={(e) => onChangeBorderColor(e.target.value)}
                      className="h-3.5 w-3.5 cursor-pointer rounded-full border-0 bg-transparent p-0"
                    />
                    <span>Custom</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Decorative Accent Motif */}
        <div>
          <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
            Decorative Trim
          </span>
          <div className="flex flex-wrap gap-1.5">
            {DECORATION_OPTIONS.map((option) => {
              const active = customization.decoration === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeDecoration(option.id)}
                  className={`min-h-8 rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-[#d994ad] bg-[#d994ad] text-white shadow-2xs"
                      : "border-[#efd3de] bg-[#fff9fb] text-[#7c5d69] hover:bg-[#fcecf2]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
