import type { WebCodecsSupport } from "@iproov/shared";
import { DEFAULT_CAMERA_CONFIG } from "@iproov/shared/utils";

/**
 * Gets media constraints for requesting front-facing camera at highest resolution
 * @param idealWidth Ideal width in pixels (default: 1920)
 * @param idealHeight Ideal height in pixels (default: 1080)
 */
export function getCameraConstraints(
  idealWidth = DEFAULT_CAMERA_CONFIG.idealWidth,
  idealHeight = DEFAULT_CAMERA_CONFIG.idealHeight
): MediaStreamConstraints {
  return {
    video: {
      facingMode: DEFAULT_CAMERA_CONFIG.facingMode,
      width: { ideal: idealWidth },
      height: { ideal: idealHeight },
    },
    audio: false,
  };
}

/**
 * Selects the best available camera device (prefers front-facing)
 * @returns Selected camera device or null if none available
 */
export async function selectBestCamera(): Promise<MediaDeviceInfo | null> {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const cameras = devices.filter((device) => device.kind === "videoinput");

    if (cameras.length === 0) {
      return null;
    }

    // Prefer front-facing cameras (those with "front" in label)
    const frontCamera = cameras.find((camera) =>
      camera.label.toLowerCase().includes("front")
    );

    // Return front camera if found, otherwise return first available
    return frontCamera || cameras[0];
  } catch (error) {
    // Silently fail in test environment, log in production
    if (process.env.NODE_ENV !== "test") {
      console.error("Failed to enumerate camera devices:", error);
    }
    return null;
  }
}

/**
 * Checks if the browser supports WebCodecs API
 * @returns Object with detailed support information
 */
export function checkWebCodecsSupport(): WebCodecsSupport {
  const hasVideoEncoder = typeof VideoEncoder !== "undefined";
  const hasVideoDecoder = typeof VideoDecoder !== "undefined";
  const hasVideoFrame = typeof VideoFrame !== "undefined";

  return {
    hasVideoEncoder,
    hasVideoDecoder,
    hasVideoFrame,
    isSupported: hasVideoEncoder && hasVideoDecoder && hasVideoFrame,
  };
}

/**
 * Requests access to the user's camera with optimal settings
 * @returns MediaStream from the camera
 * @throws Error if camera access is denied or unavailable
 */
export async function requestCameraAccess(): Promise<MediaStream> {
  try {
    const constraints = getCameraConstraints();
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    return stream;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "NotAllowedError") {
        throw new Error("User denied camera permission");
      }
      throw error;
    }
    throw new Error("Failed to access camera");
  }
}

/**
 * Stops all tracks in a media stream and releases the camera
 * @param stream MediaStream to stop
 */
export function stopMediaStream(stream: MediaStream): void {
  stream.getTracks().forEach((track) => {
    track.stop();
  });
}

/**
 * Gets the actual video dimensions from a stream
 * @param stream MediaStream to inspect
 * @returns Object with width and height, or null if unavailable
 */
export function getStreamDimensions(stream: MediaStream): { width: number; height: number } | null {
  const videoTrack = stream.getVideoTracks()[0];
  if (!videoTrack) {
    return null;
  }

  const settings = videoTrack.getSettings();
  return {
    width: settings.width || 0,
    height: settings.height || 0,
  };
}
