export const PHOTO_COUNT_OPTIONS = [1, 2, 3, 4, 5, 6, 8] as const;
export type PhotoCount = (typeof PHOTO_COUNT_OPTIONS)[number];

export const COUNTDOWN_OPTIONS = [3, 5, 10] as const;
export type CountdownSeconds = (typeof COUNTDOWN_OPTIONS)[number];

export const INTERVAL_OPTIONS = [2, 3, 5] as const;
export type IntervalSeconds = (typeof INTERVAL_OPTIONS)[number];

export type CaptureMode = "automatic" | "manual";

export type FacingModePreference = "user" | "environment";

export type CameraStatus =
  | "idle"
  | "requesting"
  | "ready"
  | "denied"
  | "unavailable"
  | "error";

export interface CameraDevice {
  deviceId: string;
  label: string;
}

export interface CaptureSettings {
  photoCount: PhotoCount;
  countdownSeconds: CountdownSeconds;
  intervalSeconds: IntervalSeconds;
  mode: CaptureMode;
}

export interface CapturedPhoto {
  id: string;
  blob: Blob;
  objectUrl: string;
  width: number;
  height: number;
  capturedAt: number;
  mirrored: boolean;
}

export type SessionPhase =
  | "idle"
  | "countdown"
  | "capturing"
  | "interval"
  | "paused"
  | "manual_active"
  | "completed";

export interface PausedTimerSnapshot {
  phase: "countdown" | "interval";
  remainingSeconds: number;
  targetSlotIndex: number;
}

export const DEFAULT_CAPTURE_SETTINGS: CaptureSettings = {
  photoCount: 4,
  countdownSeconds: 3,
  intervalSeconds: 2,
  mode: "automatic",
};
