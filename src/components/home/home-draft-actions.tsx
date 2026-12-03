"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  listSavedCreations,
  loadCreationById,
} from "@/lib/persistence/creations-repository";
import { openCreationFromStorage } from "@/lib/persistence/draft-store";
import { ACTIVE_DRAFT_ID } from "@/types/persistence";

export function HomeDraftActions() {
  const router = useRouter();
  const [hasDraft, setHasDraft] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [openingDraft, setOpeningDraft] = useState(false);

  useEffect(() => {
    let active = true;
    async function checkLocalStorage() {
      try {
        const [draft, saved] = await Promise.all([
          loadCreationById(ACTIVE_DRAFT_ID),
          listSavedCreations({ includeDraft: false }),
        ]);
        if (!active) return;
        setHasDraft(Boolean(draft && draft.record.photoCount > 0));
        setSavedCount(saved.length);
      } catch {
        // IndexedDB unavailable or empty; degrade silently on homepage
      }
    }
    void checkLocalStorage();
    return () => {
      active = false;
    };
  }, []);

  if (!hasDraft && savedCount === 0) {
    return (
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
        <Link
          href="/creations"
          className="text-xs font-medium text-[#9f7585] underline decoration-[#e2bccb] underline-offset-4 transition hover:text-[#654c55]"
        >
          Saved Creations Gallery
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
      {hasDraft ? (
        <button
          type="button"
          disabled={openingDraft}
          onClick={async () => {
            setOpeningDraft(true);
            const ok = await openCreationFromStorage(ACTIVE_DRAFT_ID);
            if (ok) {
              router.push("/editor");
            } else {
              setOpeningDraft(false);
            }
          }}
          className="rounded-full border border-[#d994ad] bg-white px-5 py-2.5 text-xs font-semibold text-[#8c4b64] shadow-xs transition hover:bg-[#fff2f6] disabled:opacity-60"
        >
          {openingDraft ? "Restoring Draft…" : "Continue Latest Draft →"}
        </button>
      ) : null}

      <Link
        href="/creations"
        className="rounded-full border border-[#ead0db] bg-white/85 px-5 py-2.5 text-xs font-medium text-[#755762] transition hover:bg-[#fcecf2]"
      >
        Saved Creations ({savedCount})
      </Link>
    </div>
  );
}
