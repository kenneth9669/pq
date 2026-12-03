import { useSyncExternalStore } from "react";
import {
  getCameraEffectDefinition,
  sanitizeEffectIntensity,
} from "@/lib/effects/pixel-effects";
import {
  EFFECT_INTENSITY_LIMITS,
  type ActiveCameraEffectConfig,
  type CameraEffectId,
} from "@/types/effects";
import type { FilterPresetId } from "@/types/photo-edit";

export interface CameraEffectsState extends ActiveCameraEffectConfig {
  filterPreset: FilterPresetId;
}

const DEFAULT_CAMERA_EFFECTS_STATE: CameraEffectsState = {
  filterPreset: "natural",
  effectId: "none",
  intensity: EFFECT_INTENSITY_LIMITS.default,
};

type Listener = () => void;

let state: CameraEffectsState = { ...DEFAULT_CAMERA_EFFECTS_STATE };
const listeners = new Set<Listener>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function getCameraEffectsSnapshot(): CameraEffectsState {
  return state;
}

function subscribeCameraEffects(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCameraEffects(): CameraEffectsState {
  return useSyncExternalStore(
    subscribeCameraEffects,
    getCameraEffectsSnapshot,
    () => DEFAULT_CAMERA_EFFECTS_STATE
  );
}

export function setCameraFilterPreset(filterPreset: FilterPresetId): void {
  if (state.filterPreset === filterPreset) {
    return;
  }
  state = {
    ...state,
    filterPreset,
  };
  emit();
}

export function setCameraEffect(
  effectId: CameraEffectId,
  intensity?: number
): void {
  const def = getCameraEffectDefinition(effectId);
  const nextIntensity =
    effectId === "none"
      ? EFFECT_INTENSITY_LIMITS.default
      : sanitizeEffectIntensity(
          intensity ??
            (state.effectId === effectId
              ? state.intensity
              : def.defaultIntensity)
        );
  if (state.effectId === effectId && state.intensity === nextIntensity) {
    return;
  }
  state = {
    ...state,
    effectId,
    intensity: nextIntensity,
  };
  emit();
}

export function setCameraEffectIntensity(intensity: number): void {
  const nextIntensity = sanitizeEffectIntensity(intensity);
  if (state.intensity === nextIntensity) {
    return;
  }
  state = {
    ...state,
    intensity: nextIntensity,
  };
  emit();
}

export function resetCameraEffects(): void {
  if (
    state.filterPreset === DEFAULT_CAMERA_EFFECTS_STATE.filterPreset &&
    state.effectId === DEFAULT_CAMERA_EFFECTS_STATE.effectId &&
    state.intensity === DEFAULT_CAMERA_EFFECTS_STATE.intensity
  ) {
    return;
  }
  state = { ...DEFAULT_CAMERA_EFFECTS_STATE };
  emit();
}
