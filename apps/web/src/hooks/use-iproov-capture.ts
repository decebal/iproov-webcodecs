import { useState, useCallback, useRef } from "react";
import type { CaptureState, FlashState } from "@iproov/shared";
import { createFlashPattern, generateFlashSequence } from "@/lib/flash-pattern";
import { requestCameraAccess, stopMediaStream, getStreamDimensions } from "@/lib/camera";
import { createVideoEncoder, encodeFrames, createVideoBlob } from "@/lib/encoder";

interface UseIProovCaptureResult {
  state: CaptureState;
  videoUrl: string | null;
  startCapture: () => Promise<void>;
  stopCapture: () => void;
  currentFlashState: FlashState | null;
}

/**
 * Custom hook for managing iProov camera capture with WebCodecs
 */
export function useIProovCapture(): UseIProovCaptureResult {
  const [state, setState] = useState<CaptureState>({
    isCapturing: false,
    currentFrame: 0,
    capturedFrames: 0,
    error: null,
  });

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [currentFlashState, setCurrentFlashState] = useState<FlashState | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const encoderRef = useRef<VideoEncoder | null>(null);
  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const chunksRef = useRef<EncodedVideoChunk[]>([]);
  const framesRef = useRef<VideoFrame[]>([]);

  /**
   * Captures a frame from the video stream
   */
  const captureFrame = useCallback((_flashState: FlashState): VideoFrame | null => {
    if (!videoElementRef.current) return null;

    try {
      const canvas = document.createElement("canvas");
      const video = videoElementRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      ctx.drawImage(video, 0, 0);

      // Create VideoFrame from canvas
      const frame = new VideoFrame(canvas, {
        timestamp: performance.now() * 1000, // Convert to microseconds
      });

      return frame;
    } catch (error) {
      console.error("Failed to capture frame:", error);
      return null;
    }
  }, []);

  /**
   * Starts the capture sequence
   */
  const startCapture = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isCapturing: true, error: null }));

      // Reset state
      chunksRef.current = [];
      framesRef.current = [];

      // Request camera access
      const stream = await requestCameraAccess();
      streamRef.current = stream;

      // Create video element to display stream
      const video = document.createElement("video");
      video.srcObject = stream;
      video.autoplay = true;
      video.playsInline = true;
      videoElementRef.current = video;

      // Wait for video to be ready
      await new Promise<void>((resolve) => {
        video.onloadedmetadata = () => {
          video.play();
          resolve();
        };
      });

      // Get stream dimensions
      const dimensions = getStreamDimensions(stream);
      if (!dimensions) {
        throw new Error("Failed to get video dimensions");
      }

      // Create encoder
      const encoder = await createVideoEncoder(
        {
          codec: "vp8",
          width: dimensions.width,
          height: dimensions.height,
          bitrate: 2_000_000,
          framerate: 2, // 2 FPS (20 frames over 10 seconds)
        },
        (chunk) => {
          chunksRef.current.push(chunk);
        },
        (error) => {
          setState((prev) => ({ ...prev, error }));
        }
      );
      encoderRef.current = encoder;

      // Generate flash sequence
      const pattern = createFlashPattern();
      const sequence = generateFlashSequence(pattern);

      // Capture frames according to pattern
      for (let i = 0; i < sequence.length; i++) {
        const { state: flashState } = sequence[i];

        // Update flash state
        setCurrentFlashState(flashState);

        // Wait until the correct time
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Capture frame
        const frame = captureFrame(flashState);
        if (frame) {
          framesRef.current.push(frame);
          setState((prev) => ({
            ...prev,
            currentFrame: i,
            capturedFrames: prev.capturedFrames + 1,
          }));
        }
      }

      // Encode all captured frames
      await encodeFrames(encoder, framesRef.current);

      // Get video dimensions from first frame or use defaults
      const width = videoElementRef.current?.videoWidth || 1920;
      const height = videoElementRef.current?.videoHeight || 1080;

      // Create video blob with proper WebM container
      const blob = await createVideoBlob(chunksRef.current, width, height, 30);
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);

      // Cleanup
      setState((prev) => ({ ...prev, isCapturing: false }));
      setCurrentFlashState(null);

      // Stop camera
      if (streamRef.current) {
        stopMediaStream(streamRef.current);
        streamRef.current = null;
      }

      // Close encoder
      if (encoderRef.current) {
        encoderRef.current.close();
        encoderRef.current = null;
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isCapturing: false,
        error: error instanceof Error ? error : new Error("Unknown error"),
      }));
    }
  }, [captureFrame]);

  /**
   * Stops the capture sequence and cleans up resources
   */
  const stopCapture = useCallback(() => {
    // Stop camera
    if (streamRef.current) {
      stopMediaStream(streamRef.current);
      streamRef.current = null;
    }

    // Close encoder
    if (encoderRef.current) {
      encoderRef.current.close();
      encoderRef.current = null;
    }

    // Close any remaining frames
    for (const frame of framesRef.current) {
      frame.close();
    }
    framesRef.current = [];

    // Reset state
    setState({
      isCapturing: false,
      currentFrame: 0,
      capturedFrames: 0,
      error: null,
    });

    setCurrentFlashState(null);
  }, []);

  return {
    state,
    videoUrl,
    startCapture,
    stopCapture,
    currentFlashState,
  };
}
