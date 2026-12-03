"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  CameraDevice,
  CameraStatus,
  FacingModePreference,
} from "@/types/photo-booth";

export interface UseCameraOptions {
  onBeforeStreamSwitch?: () => void;
}

export interface UseCameraResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: CameraStatus;
  isVideoReady: boolean;
  devices: CameraDevice[];
  activeDeviceId: string | null;
  facingMode: FacingModePreference;
  isMirrored: boolean;
  errorMessage: string | null;
  startCamera: (opts?: {
    deviceId?: string | null;
    facingMode?: FacingModePreference;
  }) => Promise<void>;
  stopCamera: () => void;
  selectDevice: (deviceId: string) => Promise<void>;
  switchFacingMode: () => Promise<void>;
  toggleMirror: () => void;
  handleVideoLoaded: () => void;
}

function inferFacingFromLabel(label: string): FacingModePreference | null {
  const normalized = label.toLowerCase();
  if (/\b(back|rear|environment|world)\b/.test(normalized)) {
    return "environment";
  }
  if (/\b(front|user|facetime|selfie)\b/.test(normalized)) {
    return "user";
  }
  return null;
}

export function useCamera(options?: UseCameraOptions): UseCameraResult {
  const onBeforeStreamSwitchRef = useRef(options?.onBeforeStreamSwitch);
  useEffect(() => {
    onBeforeStreamSwitchRef.current = options?.onBeforeStreamSwitch;
  }, [options?.onBeforeStreamSwitch]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(true);
  const statusRef = useRef<CameraStatus>("idle");
  const activeDeviceIdRef = useRef<string | null>(null);
  const facingModeRef = useRef<FacingModePreference>("user");
  const startCameraRef = useRef<
    (opts?: {
      deviceId?: string | null;
      facingMode?: FacingModePreference;
    }) => Promise<void>
  >(() => Promise.resolve());

  const [status, setStatusState] = useState<CameraStatus>("requesting");
  const [isVideoReady, setIsVideoReady] = useState<boolean>(false);
  const [devices, setDevices] = useState<CameraDevice[]>([]);
  const [activeDeviceId, setActiveDeviceId] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<FacingModePreference>("user");
  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const setStatus = useCallback((next: CameraStatus) => {
    statusRef.current = next;
    setStatusState(next);
  }, []);

  const stopTracksOnly = useCallback(() => {
    const currentStream = streamRef.current;
    if (currentStream) {
      for (const track of currentStream.getTracks()) {
        track.onended = null;
        track.stop();
      }
      streamRef.current = null;
    }

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.pause();
      videoEl.srcObject = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    requestIdRef.current += 1;
    stopTracksOnly();
    if (mountedRef.current) {
      setIsVideoReady(false);
      setStatus("idle");
    }
  }, [setStatus, stopTracksOnly]);

  const refreshDevices = useCallback(async (): Promise<CameraDevice[]> => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.enumerateDevices
    ) {
      return [];
    }

    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices.filter((d) => d.kind === "videoinput");
      const seen = new Set<string>();
      const mapped: CameraDevice[] = [];

      videoInputs.forEach((device, index) => {
        if (!device.deviceId || seen.has(device.deviceId)) {
          return;
        }
        seen.add(device.deviceId);
        mapped.push({
          deviceId: device.deviceId,
          label: device.label?.trim() || `Camera ${index + 1}`,
        });
      });

      if (mountedRef.current) {
        setDevices(mapped);
      }
      return mapped;
    } catch {
      return [];
    }
  }, []);

  const requestUserMediaWithFallback = useCallback(
    async (
      targetDeviceId: string | null,
      targetFacing: FacingModePreference
    ): Promise<MediaStream> => {
      const candidates: MediaStreamConstraints[] = [];

      if (targetDeviceId) {
        candidates.push({
          audio: false,
          video: {
            deviceId: { exact: targetDeviceId },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        });
        candidates.push({
          audio: false,
          video: {
            deviceId: { exact: targetDeviceId },
          },
        });
      }

      candidates.push({
        audio: false,
        video: {
          facingMode: { ideal: targetFacing },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });

      candidates.push({
        audio: false,
        video: {
          facingMode: { ideal: targetFacing },
        },
      });

      candidates.push({
        audio: false,
        video: true,
      });

      let lastError: unknown = null;
      for (const constraints of candidates) {
        try {
          return await navigator.mediaDevices.getUserMedia(constraints);
        } catch (err) {
          lastError = err;
          const errName = err instanceof DOMException ? err.name : "";
          // Stop immediately on permission denial or hardware lock; do not retry
          if (
            errName === "NotAllowedError" ||
            errName === "PermissionDeniedError" ||
            errName === "SecurityError" ||
            errName === "NotReadableError" ||
            errName === "TrackStartError"
          ) {
            throw err;
          }
        }
      }

      throw lastError ?? new Error("Unable to access camera.");
    },
    []
  );

  const startCamera = useCallback(
    async (opts?: {
      deviceId?: string | null;
      facingMode?: FacingModePreference;
    }) => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function"
      ) {
        stopTracksOnly();
        if (mountedRef.current) {
          setIsVideoReady(false);
          setStatus("unavailable");
          setErrorMessage(
            "Camera access is not supported in this browser. Please open PRETTY in a modern browser over HTTPS or localhost."
          );
        }
        return;
      }

      const reqId = ++requestIdRef.current;
      stopTracksOnly();

      const targetFacing = opts?.facingMode ?? facingModeRef.current;
      const targetDeviceId =
        opts && "deviceId" in opts
          ? (opts.deviceId ?? null)
          : activeDeviceIdRef.current;

      if (mountedRef.current) {
        setIsVideoReady(false);
        setErrorMessage(null);
        setStatus("requesting");
      }

      try {
        const stream = await requestUserMediaWithFallback(
          targetDeviceId,
          targetFacing
        );

        // Prevent duplicate or orphaned streams if unmounted or superseded
        if (!mountedRef.current || reqId !== requestIdRef.current) {
          for (const track of stream.getTracks()) {
            track.stop();
          }
          return;
        }

        const videoTrack = stream.getVideoTracks()[0];
        if (!videoTrack) {
          for (const track of stream.getTracks()) {
            track.stop();
          }
          setStatus("unavailable");
          setErrorMessage("No active video track was returned by the camera.");
          return;
        }

        const settings = videoTrack.getSettings();
        const resolvedDeviceId = settings.deviceId || targetDeviceId || null;

        let resolvedFacing: FacingModePreference = targetFacing;
        if (settings.facingMode === "environment") {
          resolvedFacing = "environment";
        } else if (settings.facingMode === "user") {
          resolvedFacing = "user";
        } else {
          const inferred = inferFacingFromLabel(videoTrack.label || "");
          if (inferred) {
            resolvedFacing = inferred;
          }
        }

        streamRef.current = stream;
        activeDeviceIdRef.current = resolvedDeviceId;
        facingModeRef.current = resolvedFacing;

        videoTrack.onended = () => {
          if (!mountedRef.current || streamRef.current !== stream) {
            return;
          }
          onBeforeStreamSwitchRef.current?.();
          stopTracksOnly();
          setIsVideoReady(false);
          void refreshDevices().then((available) => {
            if (!mountedRef.current) return;
            if (available.length === 0) {
              setStatus("unavailable");
              setErrorMessage("The camera was disconnected.");
            } else {
              activeDeviceIdRef.current = available[0].deviceId;
              void startCameraRef.current({ deviceId: available[0].deviceId });
            }
          });
        };

        const videoEl = videoRef.current;
        if (videoEl) {
          videoEl.srcObject = stream;
          try {
            await videoEl.play();
          } catch {
            // Autoplay with muted+playsInline generally succeeds; readiness event also fires
          }
          if (
            videoEl.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
            videoEl.videoWidth > 0
          ) {
            setIsVideoReady(true);
          }
        }

        await refreshDevices();

        if (!mountedRef.current || reqId !== requestIdRef.current) {
          stopTracksOnly();
          return;
        }

        setActiveDeviceId(resolvedDeviceId);
        setFacingMode(resolvedFacing);
        setIsMirrored(resolvedFacing === "user");
        setStatus("ready");
      } catch (err) {
        if (!mountedRef.current || reqId !== requestIdRef.current) {
          return;
        }

        stopTracksOnly();
        setIsVideoReady(false);

        const errName = err instanceof DOMException ? err.name : "";
        if (
          errName === "NotAllowedError" ||
          errName === "PermissionDeniedError" ||
          errName === "SecurityError"
        ) {
          setStatus("denied");
          setErrorMessage(
            "Camera permission was denied. Please allow camera access in your browser settings and try again."
          );
        } else if (
          errName === "NotFoundError" ||
          errName === "DevicesNotFoundError"
        ) {
          setStatus("unavailable");
          setErrorMessage("No camera was found on this device.");
        } else if (
          errName === "NotReadableError" ||
          errName === "TrackStartError"
        ) {
          setStatus("error");
          setErrorMessage(
            "Your camera is currently busy in another application or browser tab."
          );
        } else {
          setStatus("error");
          setErrorMessage(
            "Could not start the camera. Please check your camera connection and try again."
          );
        }
      }
    },
    [refreshDevices, requestUserMediaWithFallback, setStatus, stopTracksOnly]
  );

  useEffect(() => {
    startCameraRef.current = startCamera;
  }, [startCamera]);

  const selectDevice = useCallback(
    async (deviceId: string) => {
      if (!deviceId || deviceId === activeDeviceIdRef.current) {
        return;
      }
      onBeforeStreamSwitchRef.current?.();
      activeDeviceIdRef.current = deviceId;
      await startCamera({ deviceId });
    },
    [startCamera]
  );

  const switchFacingMode = useCallback(async () => {
    onBeforeStreamSwitchRef.current?.();
    const nextFacing: FacingModePreference =
      facingModeRef.current === "user" ? "environment" : "user";

    const currentDevices = await refreshDevices();
    if (currentDevices.length > 1) {
      const matchingOpposite = currentDevices.find(
        (d) =>
          d.deviceId !== activeDeviceIdRef.current &&
          inferFacingFromLabel(d.label) === nextFacing
      );

      if (matchingOpposite) {
        activeDeviceIdRef.current = matchingOpposite.deviceId;
        facingModeRef.current = nextFacing;
        await startCamera({
          deviceId: matchingOpposite.deviceId,
          facingMode: nextFacing,
        });
        return;
      }

      // If multiple cameras exist without front/rear labels (e.g. desktop webcams), cycle to next camera
      const currentIndex = currentDevices.findIndex(
        (d) => d.deviceId === activeDeviceIdRef.current
      );
      if (currentIndex !== -1) {
        const nextDevice =
          currentDevices[(currentIndex + 1) % currentDevices.length];
        activeDeviceIdRef.current = nextDevice.deviceId;
        facingModeRef.current = nextFacing;
        await startCamera({
          deviceId: nextDevice.deviceId,
          facingMode: nextFacing,
        });
        return;
      }
    }

    activeDeviceIdRef.current = null;
    facingModeRef.current = nextFacing;
    await startCamera({ deviceId: null, facingMode: nextFacing });
  }, [refreshDevices, startCamera]);

  const toggleMirror = useCallback(() => {
    setIsMirrored((prev) => !prev);
  }, []);

  const handleVideoLoaded = useCallback(() => {
    const videoEl = videoRef.current;
    if (
      videoEl &&
      videoEl.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
      videoEl.videoWidth > 0 &&
      videoEl.videoHeight > 0
    ) {
      setIsVideoReady(true);
    }
  }, []);

  // Re-attach stream if video element mounts after stream acquisition
  useEffect(() => {
    const videoEl = videoRef.current;
    const stream = streamRef.current;
    if (status === "ready" && videoEl && stream && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
      void videoEl.play().catch(() => {});
    }
  }, [status]);

  // Initial camera startup, devicechange listener, and Permissions API listener
  useEffect(() => {
    mountedRef.current = true;

    const initialTimer = window.setTimeout(() => {
      void startCamera();
    }, 0);

    const handleDeviceChange = () => {
      void refreshDevices().then((updated) => {
        if (!mountedRef.current) return;
        if (updated.length > 0 && statusRef.current === "unavailable") {
          void startCamera({ deviceId: updated[0].deviceId });
        }
      });
    };

    if (
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.addEventListener
    ) {
      navigator.mediaDevices.addEventListener(
        "devicechange",
        handleDeviceChange
      );
    }

    let permissionStatus: PermissionStatus | null = null;
    const handlePermissionChange = () => {
      if (!mountedRef.current || !permissionStatus) return;
      if (permissionStatus.state === "denied") {
        onBeforeStreamSwitchRef.current?.();
        requestIdRef.current += 1;
        stopTracksOnly();
        setIsVideoReady(false);
        setStatus("denied");
        setErrorMessage(
          "Camera permission was revoked. Please re-enable camera access in your browser settings."
        );
      } else if (
        permissionStatus.state === "granted" &&
        statusRef.current === "denied"
      ) {
        void startCamera();
      }
    };

    if (
      typeof navigator !== "undefined" &&
      navigator.permissions &&
      typeof navigator.permissions.query === "function"
    ) {
      navigator.permissions
        .query({ name: "camera" as PermissionName })
        .then((perm) => {
          if (!mountedRef.current) return;
          permissionStatus = perm;
          perm.addEventListener("change", handlePermissionChange);
        })
        .catch(() => {
          // Some browsers do not support querying "camera" via Permissions API
        });
    }

    return () => {
      mountedRef.current = false;
      window.clearTimeout(initialTimer);
      requestIdRef.current += 1;
      stopTracksOnly();

      if (
        typeof navigator !== "undefined" &&
        navigator.mediaDevices?.removeEventListener
      ) {
        navigator.mediaDevices.removeEventListener(
          "devicechange",
          handleDeviceChange
        );
      }

      if (permissionStatus) {
        permissionStatus.removeEventListener("change", handlePermissionChange);
      }
    };
  }, [refreshDevices, setStatus, startCamera, stopTracksOnly]);

  return {
    videoRef,
    status,
    isVideoReady,
    devices,
    activeDeviceId,
    facingMode,
    isMirrored,
    errorMessage,
    startCamera,
    stopCamera,
    selectDevice,
    switchFacingMode,
    toggleMirror,
    handleVideoLoaded,
  };
}
