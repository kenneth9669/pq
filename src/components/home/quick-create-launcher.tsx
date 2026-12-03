"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { QUICK_CREATE_DIRECTIONS } from "@/lib/randomizer/engine";
import type { QuickCreateDirectionId } from "@/types/randomizer";

export function QuickCreateLauncher() {
  const router = useRouter();
  const [selectedDirection, setSelectedDirection] =
    useState<QuickCreateDirectionId>("surprise");

  const handleLaunch = () => {
    router.push(`/camera?quick=${encodeURIComponent(selectedDirection)}`);
  };

  return (
    <div className="mt-7 rounded-3xl border border-[#f2d6e0] bg-white/85 p-4 shadow-lg shadow-[#e8c4d1]/25 backdrop-blur-sm">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9d6e7f]">
          Quick Create Vibe
        </span>
        <span className="text-[11px] text-[#a98a96]">
          1-click theme, layout &amp; live camera look
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_CREATE_DIRECTIONS.slice(0, 7).map((dir) => {
          const active = selectedDirection === dir.id;
          return (
            <button
              key={dir.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedDirection(dir.id)}
              style={{
                backgroundColor: active ? "#d58ba5" : dir.accentBg,
                color: active ? "#ffffff" : dir.accentText,
              }}
              className="rounded-full px-3 py-1 text-[11px] font-semibold transition hover:opacity-90"
            >
              {dir.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleLaunch}
        className="mt-3 w-full rounded-full border border-[#d994ad] bg-[#fff5f8] px-5 py-2.5 text-xs font-semibold text-[#8c4b64] transition hover:bg-[#fceaf1]"
      >
        ✨ Quick Create in Booth ({QUICK_CREATE_DIRECTIONS.find((d) => d.id === selectedDirection)?.label}) →
      </button>
    </div>
  );
}
