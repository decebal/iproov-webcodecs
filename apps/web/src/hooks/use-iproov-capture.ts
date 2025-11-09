import { useState, useCallback, useRef } from "react";
import type { CaptureState, FlashState } from "@iproov/shared";
import { createFlashPattern, generateFlashSequence } from "@/lib/flash-pattern";
import { requestCameraAccess, stopMediaStream, getStreamDimensions } from "@/lib/camera";
import { createVideoEncoder, encodeFrames, createVideoBlob } from "@/lib/encoder";

interface UseIProovCaptureResult {
  state: CaptureState;
  videoUrl: string | null;
  thumbnailUrl: string | null;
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
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [currentFlashState, setCurrentFlashState] = useState<FlashState | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const encoderRef = useRef<VideoEncoder | null>(null);
  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const chunksRef = useRef<EncodedVideoChunk[]>([]);
  const framesRef = useRef<VideoFrame[]>([]);
  const shouldStopRef = useRef<boolean>(false);
  const recordingStartTimeRef = useRef<number>(0);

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

      // Create VideoFrame from canvas with relative timestamp from recording start
      const relativeTimestamp = (performance.now() - recordingStartTimeRef.current) * 1000; // Convert to microseconds
      const frame = new VideoFrame(canvas, {
        timestamp: relativeTimestamp,
        duration: 500000, // 500ms in microseconds - each frame displays for 500ms
      });

      return frame;
    } catch (error) {
      return null;
    }
  }, []);

  /**
   * Starts the capture sequence
   */
  const startCapture = useCallback(async () => {
    try {
      setState((prev) => ({
        ...prev,
        isCapturing: true,
        error: null,
        currentFrame: 0,
        capturedFrames: 0,
      }));

      // Reset all state including video URLs
      setVideoUrl(null);
      setThumbnailUrl(null);
      setCurrentFlashState(null);
      chunksRef.current = [];
      framesRef.current = [];
      shouldStopRef.current = false;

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

      // Reset recording start time right before capturing first frame
      recordingStartTimeRef.current = performance.now();

      // Capture frames according to pattern
      for (let i = 0; i < sequence.length; i++) {
        // Check if we should stop
        if (shouldStopRef.current) {
          break;
        }

        const { state: flashState } = sequence[i];

        // Update flash state
        setCurrentFlashState(flashState);

        // Capture frame FIRST at the correct timestamp
        const frame = captureFrame(flashState);

        // Check if we should stop after capture
        if (shouldStopRef.current) {
          if (frame) frame.close();
          break;
        }

        // Wait until next frame (capture happens at 0, 500ms, 1000ms, etc.)
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (frame) {
          framesRef.current.push(frame);

          // Capture thumbnail from first frame
          if (i === 0 && videoElementRef.current) {
            try {
              const canvas = document.createElement("canvas");
              canvas.width = videoElementRef.current.videoWidth;
              canvas.height = videoElementRef.current.videoHeight;
              const ctx = canvas.getContext("2d");
              if (ctx) {
                ctx.drawImage(videoElementRef.current, 0, 0);
                canvas.toBlob(
                  (blob) => {
                    if (blob) {
                      const url = URL.createObjectURL(blob);
                      setThumbnailUrl(url);
                    }
                  },
                  "image/jpeg",
                  0.9
                );
              }
            } catch (error) {
              // Thumbnail capture failed - not critical, continue
            }
          }

          setState((prev) => ({
            ...prev,
            currentFrame: i,
            capturedFrames: prev.capturedFrames + 1,
          }));
        }
      }

      // Only encode and create video if we weren't stopped early
      if (!shouldStopRef.current && framesRef.current.length > 0) {
        try {
          // Encode all captured frames
          await encodeFrames(encoder, framesRef.current);

          // Get video dimensions from first frame or use defaults
          const width = videoElementRef.current?.videoWidth || 1920;
          const height = videoElementRef.current?.videoHeight || 1080;

          // Create video blob with proper WebM container
          const blob = await createVideoBlob(chunksRef.current, width, height, 2);
          const url = URL.createObjectURL(blob);
          setVideoUrl(url);
        } catch (encodeError) {
          setState((prev) => ({
            ...prev,
            error: encodeError instanceof Error ? encodeError : new Error("Failed to encode video"),
          }));
        }
      }

      // Always update state after capture completes
      setState((prev) => ({ ...prev, isCapturing: false }));
      setCurrentFlashState(null);

      // Only cleanup resources if not already stopped
      if (!shouldStopRef.current) {
        // Stop camera
        if (streamRef.current) {
          stopMediaStream(streamRef.current);
          streamRef.current = null;
        }

        // Close encoder
        if (encoderRef.current && encoderRef.current.state !== "closed") {
          try {
            encoderRef.current.close();
          } catch (error) {
            console.error("Error closing encoder in cleanup:", error);
          }
          encoderRef.current = null;
        }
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
    // Signal the capture loop to stop
    shouldStopRef.current = true;

    // Stop camera
    if (streamRef.current) {
      stopMediaStream(streamRef.current);
      streamRef.current = null;
    }

    // Close encoder safely
    if (encoderRef.current && encoderRef.current.state !== "closed") {
      try {
        encoderRef.current.close();
      } catch (error) {
        console.error("Error closing encoder:", error);
      }
      encoderRef.current = null;
    }

    // Close any remaining frames
    for (const frame of framesRef.current) {
      try {
        frame.close();
      } catch (error) {
        console.error("Error closing frame:", error);
      }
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
    thumbnailUrl,
    startCapture,
    stopCapture,
    currentFlashState,
  };
}
