"use client";

import { LAYOUT_DEFINITIONS } from "@/lib/layout-engine";
import type {
  LayoutDefinition,
  LayoutId,
  LayoutOrientation,
} from "@/types/layout";

export interface LayoutSelectorProps {
  selectedLayoutId: LayoutId;
  orientation: LayoutOrientation;
  availablePhotoCount: number;
  context?: "editor" | "camera";
  configuredPhotoCount?: number;
  onSelectLayout: (layoutId: LayoutId) => void;
  onSelectOrientation: (orientation: LayoutOrientation) => void;
}

function MiniLayoutDiagram({
  layout,
  orientation,
  active,
}: {
  layout: LayoutDefinition;
  orientation: LayoutOrientation;
  active: boolean;
}) {
  const spec = layout.orientations[orientation];
  const isVertical = spec.canvasHeight >= spec.canvasWidth;
  const boxW = isVertical ? 28 : 40;
  const boxH = isVertical ? 40 : 28;
  const pad = 3.5;
  const gap = 2;

  const innerW = boxW - pad * 2;
  const innerH = boxH - pad * 2;
  const cellW = (innerW - gap * (spec.columns - 1)) / spec.columns;
  const cellH = (innerH - gap * (spec.rows - 1)) / spec.rows;

  return (
    <svg
      aria-hidden="true"
      width="44"
      height="44"
      viewBox="0 0 44 44"
      className="shrink-0"
    >
      <rect
        x={(44 - boxW) / 2}
        y={(44 - boxH) / 2}
        width={boxW}
        height={boxH}
        rx="4"
        fill={active ? "#fff5f8" : "#fdf4f7"}
        stroke={active ? "#d994ad" : "#e5c5d2"}
        strokeWidth="1.5"
      />
      {Array.from({ length: layout.slotCount }).map((_, idx) => {
        const r = Math.floor(idx / spec.columns);
        const c = idx % spec.columns;
        const x = (44 - boxW) / 2 + pad + c * (cellW + gap);
        const y = (44 - boxH) / 2 + pad + r * (cellH + gap);
        return (
          <rect
            key={idx}
            x={x}
            y={y}
            width={Math.max(2, cellW)}
            height={Math.max(2, cellH)}
            rx="1.5"
            fill={active ? "#d994ad" : "#dfb2c3"}
          />
        );
      })}
    </svg>
  );
}

export function LayoutSelector({
  selectedLayoutId,
  orientation,
  availablePhotoCount,
  context = "editor",
  configuredPhotoCount,
  onSelectLayout,
  onSelectOrientation,
}: LayoutSelectorProps) {
  const subtitle =
    context === "camera" && availablePhotoCount === 0
      ? configuredPhotoCount !== undefined
        ? `Ready to capture ${configuredPhotoCount} ${
            configuredPhotoCount === 1 ? "photo" : "photos"
          }`
        : "Choose your strip or grid before capturing"
      : `${availablePhotoCount} captured ${
          availablePhotoCount === 1 ? "photo" : "photos"
        } in session`;

  return (
    <section
      aria-label="Choose photo layout and orientation"
      className="rounded-3xl border border-[#f2d6e0] bg-white/85 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl text-[#654c55]">Layout & Cut</h2>
          <p className="text-xs text-[#9c7b87]">{subtitle}</p>
        </div>

        {/* Orientation Toggle */}
        <div
          role="group"
          aria-label="Layout orientation"
          className="inline-flex rounded-full border border-[#efd2dd] bg-[#fff7fa] p-1"
        >
          {(["vertical", "horizontal"] as const).map((option) => {
            const active = orientation === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectOrientation(option)}
                className={`min-h-8 rounded-full px-3.5 py-1 text-xs font-medium capitalize transition ${
                  active
                    ? "bg-[#d994ad] text-white shadow-sm"
                    : "text-[#7d5e69] hover:bg-[#fbeaf0]"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {LAYOUT_DEFINITIONS.map((layout) => {
          const selected = layout.id === selectedLayoutId;
          const missingCount =
            context === "camera" && availablePhotoCount === 0
              ? 0
              : Math.max(0, layout.slotCount - availablePhotoCount);

          return (
            <button
              key={layout.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelectLayout(layout.id)}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                selected
                  ? "border-[#d994ad] bg-[#fef2f6] ring-2 ring-[#f3cddc]"
                  : "border-[#f0d6e0] bg-[#fffafb] hover:border-[#e2b5c7] hover:bg-[#fdf2f6]"
              }`}
            >
              <MiniLayoutDiagram
                layout={layout}
                orientation={orientation}
                active={selected}
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate text-xs font-semibold text-[#654c55]">
                    {layout.name}
                  </span>
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#9b7181] shadow-2xs">
                    {layout.slotCount}{" "}
                    {layout.slotCount === 1 ? "photo" : "photos"}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#987b85]">
                  {layout.description}
                </p>
                {missingCount > 0 && (
                  <p className="mt-1 text-[11px] font-medium text-[#b55c7c]">
                    Needs {missingCount} more{" "}
                    {missingCount === 1 ? "photo" : "photos"}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
