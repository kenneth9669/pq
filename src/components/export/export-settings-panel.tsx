"use client";

import type {
  ComputedExportDimensions,
  ExportAspectOption,
  ExportFormat,
  ExportQualityPreset,
  ExportSettings,
} from "@/types/export";

export interface ExportSettingsPanelProps {
  settings: ExportSettings;
  dimensions: ComputedExportDimensions;
  isExporting: boolean;
  exportError: string | null;
  lastDownloadedName: string | null;
  onChangeSettings: (patch: Partial<ExportSettings>) => void;
  onDownload: () => void;
}

const QUALITY_OPTIONS: readonly {
  id: ExportQualityPreset;
  label: string;
  detail: string;
}[] = [
  { id: "standard", label: "Standard", detail: "75% · Fast share" },
  { id: "high", label: "High", detail: "100% · Crisp print" },
  { id: "maximum", label: "Maximum", detail: "150% · Ultra detail" },
] as const;

const ASPECT_OPTIONS: readonly {
  id: ExportAspectOption;
  label: string;
}[] = [
  { id: "layout", label: "Match Layout" },
  { id: "square", label: "1:1 Square" },
  { id: "portrait-4-5", label: "4:5 Portrait" },
  { id: "story-9-16", label: "9:16 Story" },
] as const;

export function ExportSettingsPanel({
  settings,
  dimensions,
  isExporting,
  exportError,
  lastDownloadedName,
  onChangeSettings,
  onDownload,
}: ExportSettingsPanelProps) {
  return (
    <section
      aria-label="Export settings and download"
      className="space-y-5 rounded-3xl border border-[#f2d6e0] bg-white/90 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm sm:p-6"
    >
      <div>
        <h2 className="font-serif text-2xl text-[#654c55]">Export Settings</h2>
        <p className="mt-1 text-xs text-[#9c7b87]">
          Rendered directly on your device at full target resolution.
        </p>
      </div>

      {/* Format */}
      <div>
        <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
          File Format
        </span>
        <div
          role="group"
          aria-label="Export format"
          className="grid grid-cols-2 gap-2 rounded-full border border-[#f0d5df] bg-[#fff7fa] p-1"
        >
          {(["png", "jpeg"] as const satisfies readonly ExportFormat[]).map(
            (fmt) => {
              const active = settings.format === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeSettings({ format: fmt })}
                  className={`min-h-10 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                    active
                      ? "bg-[#d994ad] text-white shadow-sm"
                      : "text-[#7d5e69] hover:bg-[#fbeaf0]"
                  }`}
                >
                  {fmt === "png" ? "PNG (Lossless)" : "JPEG (Compact)"}
                </button>
              );
            }
          )}
        </div>
        <p className="mt-1.5 text-[11px] text-[#9c7b87]">
          {settings.format === "png"
            ? "Best for crisp text, stickers, and optional transparent backgrounds."
            : "Smaller file size for quick sharing and photo messaging."}
        </p>
      </div>

      {/* Quality Preset */}
      <div>
        <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
          Resolution Quality
        </span>
        <div
          role="group"
          aria-label="Resolution quality"
          className="grid grid-cols-3 gap-2"
        >
          {QUALITY_OPTIONS.map((opt) => {
            const active = settings.qualityPreset === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeSettings({ qualityPreset: opt.id })}
                className={`rounded-2xl border p-2.5 text-left transition ${
                  active
                    ? "border-[#d994ad] bg-[#fef1f6] ring-2 ring-[#f3cddc]"
                    : "border-[#efd3de] bg-[#fff9fb] hover:bg-[#fcecf2]"
                }`}
              >
                <span className="block text-xs font-semibold text-[#654c55]">
                  {opt.label}
                </span>
                <span className="mt-0.5 block text-[10px] text-[#987b85]">
                  {opt.detail}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* JPEG Quality Slider */}
      {settings.format === "jpeg" && (
        <div className="rounded-2xl border border-[#f2dbe4] bg-[#fff9fb] p-3.5">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="export-jpeg-quality"
              className="text-xs font-medium text-[#6e515c]"
            >
              JPEG Compression Quality
            </label>
            <span className="text-xs font-semibold tabular-nums text-[#7b5865]">
              {Math.round(settings.jpegQuality * 100)}%
            </span>
          </div>
          <input
            id="export-jpeg-quality"
            type="range"
            min={0.6}
            max={1}
            step={0.02}
            value={settings.jpegQuality}
            onChange={(e) =>
              onChangeSettings({ jpegQuality: Number(e.target.value) })
            }
            className="h-2 w-full cursor-pointer accent-[#d994ad]"
          />
        </div>
      )}

      {/* PNG Transparency Toggle */}
      {settings.format === "png" && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#f2dbe4] bg-[#fff9fb] p-3.5">
          <div>
            <span className="block text-xs font-medium text-[#654c55]">
              Transparent Background
            </span>
            <span className="text-[11px] text-[#987b85]">
              Keeps alpha transparency around rounded photo frames
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.transparentBackground}
            aria-label="Toggle transparent PNG background"
            onClick={() =>
              onChangeSettings({
                transparentBackground: !settings.transparentBackground,
              })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
              settings.transparentBackground ? "bg-[#d994ad]" : "bg-[#e5ced7]"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                settings.transparentBackground
                  ? "translate-x-6"
                  : "translate-x-1"
              }`}
            />
          </button>
        </div>
      )}

      {/* Aspect Ratio Framing */}
      <div>
        <span className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
          Output Aspect Ratio
        </span>
        <div
          role="group"
          aria-label="Output aspect ratio"
          className="grid grid-cols-2 gap-2"
        >
          {ASPECT_OPTIONS.map((opt) => {
            const active = settings.aspectOption === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeSettings({ aspectOption: opt.id })}
                className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-[#d994ad] bg-[#d994ad] text-white shadow-2xs"
                    : "border-[#efd3de] bg-[#fff9fb] text-[#755762] hover:bg-[#fcecf2]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Output Summary */}
      <div className="rounded-2xl border border-[#f2dbe4] bg-[#fdf5f8] p-3.5 text-xs text-[#73515e]">
        <div className="flex items-center justify-between">
          <span>Output dimensions</span>
          <strong className="tabular-nums">
            {dimensions.outputWidth} × {dimensions.outputHeight} px
          </strong>
        </div>
        <div className="mt-1 flex items-center justify-between text-[11px] text-[#987b85]">
          <span>Estimated canvas size</span>
          <span className="tabular-nums">
            {dimensions.estimatedMegapixels} MP
          </span>
        </div>
        {dimensions.clampedByMemoryLimit && (
          <p className="mt-2 text-[11px] text-[#9e5370]">
            Automatically capped to browser-safe maximum dimensions to ensure
            reliable export.
          </p>
        )}
      </div>

      {exportError && (
        <p
          role="alert"
          className="rounded-2xl border border-[#eab7c9] bg-[#fff1f6] px-4 py-2.5 text-xs font-medium text-[#9f3f62]"
        >
          {exportError}
        </p>
      )}

      {lastDownloadedName && !exportError && (
        <p
          role="status"
          className="rounded-2xl border border-[#d6eadf] bg-[#f1faf5] px-4 py-2.5 text-xs font-medium text-[#2c6e4e]"
        >
          Downloaded <strong>{lastDownloadedName}</strong> ♡
        </p>
      )}

      {/* Download CTA */}
      <button
        type="button"
        disabled={isExporting}
        onClick={onDownload}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#d994ad] px-6 py-3.5 text-sm font-semibold tracking-wide text-white shadow-lg shadow-[#e8c4d1]/60 transition hover:-translate-y-0.5 hover:bg-[#c77d99] disabled:translate-y-0 disabled:cursor-wait disabled:opacity-70"
      >
        {isExporting ? (
          <>
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
            />
            <span>Rendering high-res {settings.format.toUpperCase()}...</span>
          </>
        ) : (
          <span>
            Download {settings.format.toUpperCase()} ({dimensions.outputWidth}×
            {dimensions.outputHeight}) ♡
          </span>
        )}
      </button>
    </section>
  );
}
