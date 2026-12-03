import { useSyncExternalStore } from "react";
import {
  DEFAULT_LAYOUT_CUSTOMIZATION,
  buildCustomizationFromTemplate,
  computeCanvasDimensionsForAspect,
  computeCompositionGeometry,
  getLayoutDefinition,
  getTemplateById,
  sanitizeCustomCanvasSize,
  sanitizeFreeformSlot,
  selectBestInitialLayoutForCount,
} from "@/lib/layout-engine";
import type {
  CanvasAspectPreset,
  DecorationStyle,
  FreeformLayerDirection,
  FreeformSlotSpec,
  LayoutCustomization,
  LayoutId,
  LayoutOrientation,
  SavedLayoutArrangement,
  ScrapbookPaperStyle,
  TemplateId,
} from "@/types/layout";
import type { CapturedPhoto } from "@/types/photo-booth";

export type PlaygroundStarterId =
  | "asymmetric-duo"
  | "overlapping-collage"
  | "scrapbook-trio"
  | "polaroid-scatter";

export interface LayoutSessionState {
  customization: LayoutCustomization;
  /**
   * Optional explicit photo IDs selected for each preset grid slot index.
   * Unassigned or out-of-range slots fall back sequentially to unused captured photos
   * and remain null when fewer photos exist than required (never duplicating photos).
   */
  slotPhotoIds: (string | null)[];
  initializedForPhotoCount: number | null;
  hasUserSelectedLayout: boolean;
  /** Stage 8: Freeform Playground slots (bottom-to-top stacking order) */
  freeformSlots: FreeformSlotSpec[];
  selectedFreeformSlotId: string | null;
  /** Stage 8: Session-saved layout arrangements */
  savedArrangements: SavedLayoutArrangement[];
  activeSavedId: string | null;
}

type Listener = () => void;

function createSlotId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `slot-${crypto.randomUUID()}`;
  }
  return `slot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createSavedId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `saved-${crypto.randomUUID()}`;
  }
  return `saved-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

let state: LayoutSessionState = {
  customization: { ...DEFAULT_LAYOUT_CUSTOMIZATION },
  slotPhotoIds: [],
  initializedForPhotoCount: null,
  hasUserSelectedLayout: false,
  freeformSlots: [],
  selectedFreeformSlotId: null,
  savedArrangements: [],
  activeSavedId: null,
};

const listeners = new Set<Listener>();

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function restoreLayoutSessionState(
  snapshot: LayoutSessionState
): void {
  state = {
    ...snapshot,
    customization: {
      ...snapshot.customization,
      customCanvas: snapshot.customization.customCanvas
        ? { ...snapshot.customization.customCanvas }
        : undefined,
    },
    slotPhotoIds: [...snapshot.slotPhotoIds],
    freeformSlots: snapshot.freeformSlots.map((slot) => ({ ...slot })),
    savedArrangements: snapshot.savedArrangements.map((arr) => ({ ...arr })),
  };
  emitChange();
}

export function subscribeLayoutSession(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getLayoutSessionSnapshot(): LayoutSessionState {
  return state;
}

const SERVER_SNAPSHOT: LayoutSessionState = {
  customization: DEFAULT_LAYOUT_CUSTOMIZATION,
  slotPhotoIds: [],
  initializedForPhotoCount: null,
  hasUserSelectedLayout: false,
  freeformSlots: [],
  selectedFreeformSlotId: null,
  savedArrangements: [],
  activeSavedId: null,
};

export function getLayoutSessionServerSnapshot(): LayoutSessionState {
  return SERVER_SNAPSHOT;
}

export function syncInitialLayoutToCapturedCount(capturedCount: number): void {
  if (capturedCount <= 0) {
    return;
  }
  if (state.hasUserSelectedLayout || state.initializedForPhotoCount !== null) {
    return;
  }

  const suggestedLayout = selectBestInitialLayoutForCount(capturedCount);
  const keepTemplate =
    suggestedLayout === state.customization.layoutId
      ? state.customization.activeTemplateId
      : null;

  state = {
    ...state,
    customization: {
      ...state.customization,
      layoutId: suggestedLayout,
      activeTemplateId: keepTemplate,
    },
    initializedForPhotoCount: capturedCount,
  };
  emitChange();
}

export function selectLayout(layoutId: LayoutId): void {
  if (
    state.customization.layoutId === layoutId &&
    state.customization.mode !== "playground" &&
    state.hasUserSelectedLayout
  ) {
    return;
  }
  state = {
    ...state,
    customization: {
      ...state.customization,
      layoutId,
      mode: "preset",
    },
    hasUserSelectedLayout: true,
    activeSavedId: null,
  };
  emitChange();
}

export function selectOrientation(orientation: LayoutOrientation): void {
  if (
    state.customization.orientation === orientation &&
    state.hasUserSelectedLayout
  ) {
    return;
  }
  state = {
    ...state,
    customization: {
      ...state.customization,
      orientation,
    },
    hasUserSelectedLayout: true,
    activeSavedId: null,
  };
  emitChange();
}

export function applyLayoutTemplate(templateId: TemplateId): void {
  const template = getTemplateById(templateId);
  const nextCustomization = buildCustomizationFromTemplate(templateId);
  const hasFreeform = Boolean(template.freeformSlots?.length);

  state = {
    ...state,
    customization: {
      ...nextCustomization,
      mode: hasFreeform ? "playground" : "preset",
      paperTexture:
        nextCustomization.paperTexture ??
        state.customization.paperTexture ??
        "solid",
      globalShadow:
        nextCustomization.globalShadow ??
        state.customization.globalShadow ??
        false,
    },
    freeformSlots: hasFreeform
      ? template.freeformSlots!.map((spec) =>
          sanitizeFreeformSlot({
            ...spec,
            id: createSlotId(),
          })
        )
      : state.freeformSlots,
    selectedFreeformSlotId: null,
    hasUserSelectedLayout: true,
    activeSavedId: null,
  };
  emitChange();
}

export function updateLayoutCustomization(
  patch: Partial<
    Pick<
      LayoutCustomization,
      | "spacing"
      | "backgroundColor"
      | "borderEnabled"
      | "borderWidth"
      | "borderColor"
      | "cornerRadius"
      | "decoration"
      | "paperTexture"
      | "globalShadow"
    >
  >
): void {
  state = {
    ...state,
    customization: {
      ...state.customization,
      ...patch,
      activeTemplateId: null,
    },
    hasUserSelectedLayout: true,
    activeSavedId: null,
  };
  emitChange();
}

export function setDecorationStyle(decoration: DecorationStyle): void {
  updateLayoutCustomization({ decoration });
}

export function setPaperTexture(paperTexture: ScrapbookPaperStyle): void {
  updateLayoutCustomization({ paperTexture });
}

export function setCustomCanvasAspect(aspectPreset: CanvasAspectPreset): void {
  const def = getLayoutDefinition(state.customization.layoutId);
  const baseSpec = def.orientations[state.customization.orientation];
  const nextCanvas = computeCanvasDimensionsForAspect(
    aspectPreset,
    baseSpec.canvasWidth,
    baseSpec.canvasHeight
  );

  state = {
    ...state,
    customization: {
      ...state.customization,
      customCanvas: nextCanvas,
      activeTemplateId: null,
    },
    hasUserSelectedLayout: true,
    activeSavedId: null,
  };
  emitChange();
}

export function setCustomCanvasDimensions(
  width: number,
  height: number
): void {
  const nextCanvas = sanitizeCustomCanvasSize(width, height, "custom");
  state = {
    ...state,
    customization: {
      ...state.customization,
      customCanvas: nextCanvas,
      activeTemplateId: null,
    },
    hasUserSelectedLayout: true,
    activeSavedId: null,
  };
  emitChange();
}

/**
 * Converts the current predefined layout's exact geometry into editable
 * freeform slots so any predefined layout can serve as a Playground starting point.
 */
export function enterPlaygroundMode(
  availablePhotos: readonly CapturedPhoto[]
): void {
  if (state.customization.mode === "playground" && state.freeformSlots.length > 0) {
    return;
  }

  const presetConfig: LayoutCustomization = {
    ...state.customization,
    mode: "preset",
  };
  const geometry = computeCompositionGeometry(presetConfig);
  const resolved = resolveSlotPhotos(
    availablePhotos,
    geometry.slots.length,
    state.slotPhotoIds
  );

  const convertedSlots: FreeformSlotSpec[] =
    state.freeformSlots.length > 0
      ? state.freeformSlots
      : geometry.slots.map((rect, idx) =>
          sanitizeFreeformSlot({
            id: createSlotId(),
            x: (rect.x + rect.width / 2) / geometry.canvasWidth,
            y: (rect.y + rect.height / 2) / geometry.canvasHeight,
            width: rect.width / geometry.canvasWidth,
            height: rect.height / geometry.canvasHeight,
            rotation: 0,
            frameStyle:
              state.customization.decoration === "polaroid"
                ? "polaroid"
                : "standard",
            shadowEnabled: Boolean(state.customization.globalShadow),
            photoId: resolved[idx]?.id ?? null,
          })
        );

  const customCanvas =
    state.customization.customCanvas &&
    state.customization.customCanvas.aspectPreset !== "original"
      ? state.customization.customCanvas
      : {
          width: geometry.canvasWidth,
          height: geometry.canvasHeight,
          aspectPreset: "original" as const,
        };

  state = {
    ...state,
    customization: {
      ...state.customization,
      mode: "playground",
      customCanvas,
    },
    freeformSlots: convertedSlots,
    selectedFreeformSlotId: convertedSlots[0]?.id ?? null,
    hasUserSelectedLayout: true,
    activeSavedId: null,
  };
  emitChange();
}

export function exitPlaygroundMode(): void {
  if (state.customization.mode !== "playground") {
    return;
  }
  state = {
    ...state,
    customization: {
      ...state.customization,
      mode: "preset",
    },
    selectedFreeformSlotId: null,
  };
  emitChange();
}

export function selectFreeformSlot(slotId: string | null): void {
  if (state.selectedFreeformSlotId === slotId) {
    return;
  }
  state = {
    ...state,
    selectedFreeformSlotId: slotId,
  };
  emitChange();
}

export function addFreeformSlot(
  availablePhotos: readonly CapturedPhoto[] = [],
  explicitPhotoId?: string | null
): FreeformSlotSpec {
  const idx = state.freeformSlots.length;
  const offset = (idx % 5) * 0.04 - 0.08;

  let chosenPhotoId = explicitPhotoId ?? null;
  if (!chosenPhotoId && availablePhotos.length > 0) {
    const usedIds = new Set(
      state.freeformSlots.map((s) => s.photoId).filter(Boolean)
    );
    const unused = availablePhotos.find((p) => !usedIds.has(p.id));
    chosenPhotoId = unused?.id ?? null;
  }

  const newSlot = sanitizeFreeformSlot({
    id: createSlotId(),
    x: 0.5 + offset,
    y: 0.48 + offset,
    width: 0.44,
    height: 0.34,
    rotation: idx % 2 === 0 ? -3 : 3,
    frameStyle: "polaroid",
    shadowEnabled: true,
    photoId: chosenPhotoId,
  });

  state = {
    ...state,
    customization: {
      ...state.customization,
      mode: "playground",
    },
    freeformSlots: [...state.freeformSlots, newSlot],
    selectedFreeformSlotId: newSlot.id,
    activeSavedId: null,
  };
  emitChange();
  return newSlot;
}

export function removeFreeformSlot(slotId: string): boolean {
  if (!state.freeformSlots.some((s) => s.id === slotId)) {
    return false;
  }
  const nextSlots = state.freeformSlots.filter((s) => s.id !== slotId);
  const nextSelected =
    state.selectedFreeformSlotId === slotId
      ? (nextSlots[nextSlots.length - 1]?.id ?? null)
      : state.selectedFreeformSlotId;

  state = {
    ...state,
    freeformSlots: nextSlots,
    selectedFreeformSlotId: nextSelected,
    activeSavedId: null,
  };
  emitChange();
  return true;
}

export function updateFreeformSlot(
  slotId: string,
  patch: Partial<
    Pick<
      FreeformSlotSpec,
      "x" | "y" | "width" | "height" | "rotation" | "frameStyle" | "shadowEnabled"
    >
  >
): void {
  const idx = state.freeformSlots.findIndex((s) => s.id === slotId);
  if (idx === -1) return;

  const updated = sanitizeFreeformSlot({
    ...state.freeformSlots[idx],
    ...patch,
  });

  const nextSlots = [...state.freeformSlots];
  nextSlots[idx] = updated;

  state = {
    ...state,
    freeformSlots: nextSlots,
    activeSavedId: null,
  };
  emitChange();
}

export function reorderFreeformSlot(
  slotId: string,
  direction: FreeformLayerDirection
): boolean {
  const index = state.freeformSlots.findIndex((s) => s.id === slotId);
  if (index === -1) return false;

  const last = state.freeformSlots.length - 1;
  let targetIndex = index;
  if (direction === "forward") targetIndex = Math.min(last, index + 1);
  else if (direction === "backward") targetIndex = Math.max(0, index - 1);
  else if (direction === "front") targetIndex = last;
  else if (direction === "back") targetIndex = 0;

  if (targetIndex === index) return false;

  const nextSlots = [...state.freeformSlots];
  const [moved] = nextSlots.splice(index, 1);
  nextSlots.splice(targetIndex, 0, moved);

  state = {
    ...state,
    freeformSlots: nextSlots,
    activeSavedId: null,
  };
  emitChange();
  return true;
}

export function assignPhotoToFreeformSlot(
  slotId: string,
  photoId: string
): void {
  const targetIdx = state.freeformSlots.findIndex((s) => s.id === slotId);
  if (targetIdx === -1) return;

  const previousOwnerIdx = state.freeformSlots.findIndex(
    (s) => s.photoId === photoId && s.id !== slotId
  );

  const nextSlots = state.freeformSlots.map((slot) => ({ ...slot }));
  const displacedPhotoId = nextSlots[targetIdx].photoId;
  nextSlots[targetIdx].photoId = photoId;

  if (previousOwnerIdx !== -1) {
    nextSlots[previousOwnerIdx].photoId = displacedPhotoId;
  }

  state = {
    ...state,
    freeformSlots: nextSlots,
    activeSavedId: null,
  };
  emitChange();
}

export function applyPlaygroundStarterPreset(
  presetId: PlaygroundStarterId,
  availablePhotos: readonly CapturedPhoto[]
): void {
  const pickId = (idx: number): string | null =>
    availablePhotos[idx]?.id ?? null;

  let specs: Omit<FreeformSlotSpec, "id">[] = [];
  let paperTexture: ScrapbookPaperStyle =
    state.customization.paperTexture ?? "craft-paper";

  if (presetId === "asymmetric-duo") {
    specs = [
      {
        x: 0.38,
        y: 0.38,
        width: 0.56,
        height: 0.5,
        rotation: -4,
        frameStyle: "polaroid",
        shadowEnabled: true,
        photoId: pickId(0),
      },
      {
        x: 0.67,
        y: 0.68,
        width: 0.44,
        height: 0.38,
        rotation: 5,
        frameStyle: "tape-top",
        shadowEnabled: true,
        photoId: pickId(1),
      },
    ];
    paperTexture = "grid-notebook";
  } else if (presetId === "overlapping-collage") {
    specs = [
      {
        x: 0.34,
        y: 0.28,
        width: 0.48,
        height: 0.36,
        rotation: -6,
        frameStyle: "layered-card",
        shadowEnabled: true,
        photoId: pickId(0),
      },
      {
        x: 0.68,
        y: 0.35,
        width: 0.44,
        height: 0.34,
        rotation: 5,
        frameStyle: "tape-top",
        shadowEnabled: true,
        photoId: pickId(1),
      },
      {
        x: 0.36,
        y: 0.64,
        width: 0.46,
        height: 0.34,
        rotation: 4,
        frameStyle: "torn-paper",
        shadowEnabled: true,
        photoId: pickId(2),
      },
      {
        x: 0.67,
        y: 0.72,
        width: 0.44,
        height: 0.34,
        rotation: -5,
        frameStyle: "polaroid",
        shadowEnabled: true,
        photoId: pickId(3),
      },
    ];
    paperTexture = "craft-paper";
  } else if (presetId === "scrapbook-trio") {
    specs = [
      {
        x: 0.5,
        y: 0.24,
        width: 0.74,
        height: 0.32,
        rotation: -2,
        frameStyle: "tape-top",
        shadowEnabled: true,
        photoId: pickId(0),
      },
      {
        x: 0.32,
        y: 0.62,
        width: 0.44,
        height: 0.36,
        rotation: -5,
        frameStyle: "torn-paper",
        shadowEnabled: true,
        photoId: pickId(1),
      },
      {
        x: 0.7,
        y: 0.66,
        width: 0.44,
        height: 0.36,
        rotation: 4,
        frameStyle: "polaroid",
        shadowEnabled: true,
        photoId: pickId(2),
      },
    ];
    paperTexture = "gingham-soft";
  } else {
    // polaroid-scatter
    specs = [
      {
        x: 0.32,
        y: 0.3,
        width: 0.44,
        height: 0.34,
        rotation: -8,
        frameStyle: "polaroid",
        shadowEnabled: true,
        photoId: pickId(0),
      },
      {
        x: 0.68,
        y: 0.32,
        width: 0.44,
        height: 0.34,
        rotation: 7,
        frameStyle: "polaroid",
        shadowEnabled: true,
        photoId: pickId(1),
      },
      {
        x: 0.5,
        y: 0.68,
        width: 0.48,
        height: 0.36,
        rotation: -3,
        frameStyle: "polaroid",
        shadowEnabled: true,
        photoId: pickId(2),
      },
    ];
    paperTexture = "polka-pastel";
  }

  const nextFreeform = specs.map((spec) =>
    sanitizeFreeformSlot({
      ...spec,
      id: createSlotId(),
    })
  );

  const canvas =
    state.customization.customCanvas ??
    ({ width: 1280, height: 1600, aspectPreset: "4:5" } as const);

  state = {
    ...state,
    customization: {
      ...state.customization,
      mode: "playground",
      customCanvas: canvas,
      paperTexture,
      activeTemplateId: null,
    },
    freeformSlots: nextFreeform,
    selectedFreeformSlotId: nextFreeform[0]?.id ?? null,
    hasUserSelectedLayout: true,
    activeSavedId: null,
  };
  emitChange();
}

export function saveCurrentArrangement(name?: string): SavedLayoutArrangement {
  const index = state.savedArrangements.length + 1;
  const label =
    name?.trim() ||
    (state.customization.mode === "playground"
      ? `Scrapbook #${index}`
      : `Layout #${index}`);

  const saved: SavedLayoutArrangement = {
    id: createSavedId(),
    name: label,
    savedAt: Date.now(),
    customization: {
      ...state.customization,
      customCanvas: state.customization.customCanvas
        ? { ...state.customization.customCanvas }
        : undefined,
    },
    slotPhotoIds: [...state.slotPhotoIds],
    freeformSlots: state.freeformSlots.map((s) => ({ ...s })),
  };

  state = {
    ...state,
    savedArrangements: [saved, ...state.savedArrangements],
    activeSavedId: saved.id,
  };
  emitChange();
  return saved;
}

export function loadSavedArrangement(savedId: string): boolean {
  const target = state.savedArrangements.find((item) => item.id === savedId);
  if (!target) {
    return false;
  }

  state = {
    ...state,
    customization: {
      ...target.customization,
      customCanvas: target.customization.customCanvas
        ? { ...target.customization.customCanvas }
        : undefined,
    },
    slotPhotoIds: [...target.slotPhotoIds],
    freeformSlots: target.freeformSlots.map((s) => ({ ...s })),
    selectedFreeformSlotId: target.freeformSlots[0]?.id ?? null,
    activeSavedId: target.id,
    hasUserSelectedLayout: true,
  };
  emitChange();
  return true;
}

export function deleteSavedArrangement(savedId: string): boolean {
  if (!state.savedArrangements.some((item) => item.id === savedId)) {
    return false;
  }
  state = {
    ...state,
    savedArrangements: state.savedArrangements.filter((i) => i.id !== savedId),
    activeSavedId: state.activeSavedId === savedId ? null : state.activeSavedId,
  };
  emitChange();
  return true;
}

export function assignCapturedPhotoToSlot(
  slotIndex: number,
  photoId: string,
  availablePhotos: readonly CapturedPhoto[]
): void {
  const layoutDef = getLayoutDefinition(state.customization.layoutId);
  if (slotIndex < 0 || slotIndex >= layoutDef.slotCount) {
    return;
  }

  const currentResolved = resolveSlotPhotos(
    availablePhotos,
    layoutDef.slotCount,
    state.slotPhotoIds
  );

  const nextIds: (string | null)[] = currentResolved.map(
    (photo) => photo?.id ?? null
  );

  const existingIndex = nextIds.findIndex(
    (id, idx) => id === photoId && idx !== slotIndex
  );
  if (existingIndex !== -1) {
    nextIds[existingIndex] = nextIds[slotIndex] ?? null;
  }

  nextIds[slotIndex] = photoId;

  state = {
    ...state,
    slotPhotoIds: nextIds,
    activeSavedId: null,
  };
  emitChange();
}

export function replacePhotoIdInAssignments(
  previousPhotoId: string,
  nextPhotoId: string
): void {
  if (!previousPhotoId || previousPhotoId === nextPhotoId) {
    return;
  }

  let changed = false;
  let nextSlotIds = state.slotPhotoIds;
  if (state.slotPhotoIds.includes(previousPhotoId)) {
    nextSlotIds = state.slotPhotoIds.map((id) =>
      id === previousPhotoId ? nextPhotoId : id
    );
    changed = true;
  }

  let nextFreeform = state.freeformSlots;
  if (state.freeformSlots.some((s) => s.photoId === previousPhotoId)) {
    nextFreeform = state.freeformSlots.map((s) =>
      s.photoId === previousPhotoId ? { ...s, photoId: nextPhotoId } : s
    );
    changed = true;
  }

  if (!changed) {
    return;
  }

  state = {
    ...state,
    slotPhotoIds: nextSlotIds,
    freeformSlots: nextFreeform,
  };
  emitChange();
}

export function resetSlotAssignments(): void {
  if (
    state.slotPhotoIds.length === 0 &&
    state.freeformSlots.every((s) => s.photoId === null)
  ) {
    return;
  }
  state = {
    ...state,
    slotPhotoIds: [],
    freeformSlots: state.freeformSlots.map((s) => ({ ...s, photoId: null })),
  };
  emitChange();
}

/**
 * Maps available captured photos into the target layout's slots without ever
 * duplicating a photo. If fewer photos exist than `slotCount`, excess slots are `null`.
 */
export function resolveSlotPhotos(
  availablePhotos: readonly CapturedPhoto[],
  slotCount: number,
  slotPhotoIds: readonly (string | null)[]
): (CapturedPhoto | null)[] {
  const byId = new Map<string, CapturedPhoto>();
  for (const photo of availablePhotos) {
    byId.set(photo.id, photo);
  }

  const usedIds = new Set<string>();
  const resolved: (CapturedPhoto | null)[] = Array.from(
    { length: slotCount },
    () => null
  );

  for (let i = 0; i < slotCount; i += 1) {
    const requestedId = slotPhotoIds[i];
    if (requestedId && byId.has(requestedId) && !usedIds.has(requestedId)) {
      resolved[i] = byId.get(requestedId) ?? null;
      usedIds.add(requestedId);
    }
  }

  let availableCursor = 0;
  for (let i = 0; i < slotCount; i += 1) {
    if (resolved[i] !== null) {
      continue;
    }
    while (
      availableCursor < availablePhotos.length &&
      usedIds.has(availablePhotos[availableCursor].id)
    ) {
      availableCursor += 1;
    }
    if (availableCursor < availablePhotos.length) {
      const candidate = availablePhotos[availableCursor];
      resolved[i] = candidate;
      usedIds.add(candidate.id);
      availableCursor += 1;
    }
  }

  return resolved;
}

export function resolveFreeformSlotPhotos(
  availablePhotos: readonly CapturedPhoto[],
  freeformSlots: readonly FreeformSlotSpec[]
): (CapturedPhoto | null)[] {
  return resolveSlotPhotos(
    availablePhotos,
    freeformSlots.length,
    freeformSlots.map((s) => s.photoId)
  );
}

export function useLayoutSessionStore(): LayoutSessionState {
  return useSyncExternalStore(
    subscribeLayoutSession,
    getLayoutSessionSnapshot,
    getLayoutSessionServerSnapshot
  );
}
