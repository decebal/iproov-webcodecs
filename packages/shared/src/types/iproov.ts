/**
 * iProov camera capture types for WebCodecs implementation
 */

export type FlashState = 0 | 1;

export interface FlashPattern {
  states: FlashState[];
  totalDuration: number;
  frameCount: number;
}

export interface CaptureState {
  isCapturing: boolean;
  currentFrame: number;
  capturedFrames: number;
  error: Error | null;
}

export interface VideoEncoderConfig {
  codec: string;
  width: number;
  height: number;
  bitrate: number;
  framerate: number;
}

export interface WebCodecsSupport {
  hasVideoEncoder: boolean;
  hasVideoDecoder: boolean;
  hasVideoFrame: boolean;
  isSupported: boolean;
}
