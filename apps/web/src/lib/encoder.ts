import type { VideoEncoderConfig } from "@iproov/shared";
import { DEFAULT_VIDEO_CONFIG } from "@iproov/shared/utils";

/**
 * Creates and configures a VideoEncoder for encoding frames
 * @param config Encoder configuration
 * @param onChunk Callback for encoded chunks
 * @param onError Error callback
 * @returns Configured VideoEncoder
 */
export async function createVideoEncoder(
  config: VideoEncoderConfig,
  onChunk: (chunk: EncodedVideoChunk, metadata?: EncodedVideoChunkMetadata) => void,
  onError: (error: Error) => void
): Promise<VideoEncoder> {
  // Check if configuration is supported
  const support = await VideoEncoder.isConfigSupported({
    codec: config.codec,
    width: config.width,
    height: config.height,
    bitrate: config.bitrate,
    framerate: config.framerate,
  });

  if (!support.supported) {
    throw new Error(`Encoder configuration not supported: ${config.codec}`);
  }

  // Create encoder
  const encoder = new VideoEncoder({
    output: onChunk,
    error: onError,
  });

  // Configure encoder
  encoder.configure({
    codec: config.codec,
    width: config.width,
    height: config.height,
    bitrate: config.bitrate,
    framerate: config.framerate,
  });

  return encoder;
}

/**
 * Encodes an array of VideoFrames using the provided encoder
 * @param encoder VideoEncoder instance
 * @param frames Array of VideoFrame objects to encode
 */
export async function encodeFrames(encoder: VideoEncoder, frames: VideoFrame[]): Promise<void> {
  try {
    // Encode each frame
    for (let i = 0; i < frames.length; i++) {
      const frame = frames[i];

      // Encode frame (keyframe every 10 frames for better seeking)
      const keyFrame = i % 10 === 0;
      encoder.encode(frame, { keyFrame });

      // Close frame to free memory
      frame.close();
    }

    // Flush encoder to ensure all frames are processed
    await encoder.flush();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to encode frames");
  }
}

/**
 * Creates a video blob from encoded chunks using WebM muxer
 * @param chunks Array of EncodedVideoChunk objects
 * @param width Video width
 * @param height Video height
 * @param framerate Frame rate
 * @returns Blob containing properly muxed WebM video
 */
export async function createVideoBlob(
  chunks: EncodedVideoChunk[],
  width: number,
  height: number,
  framerate: number = 30
): Promise<Blob> {
  const { Muxer, ArrayBufferTarget } = await import("webm-muxer");

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: "V_VP8",
      width,
      height,
      frameRate: framerate,
    },
    firstTimestampBehavior: "offset", // Offset timestamps so first chunk starts at 0
  });

  // Add all encoded chunks to the muxer
  // webm-muxer expects the actual EncodedVideoChunk object
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    muxer.addVideoChunk(chunk);
  }

  muxer.finalize();

  const arrayBuffer = target.buffer;
  return new Blob([arrayBuffer], { type: "video/webm; codecs=vp8" });
}

/**
 * Creates a WebM file with proper container format
 * Note: This is a simplified version. A full implementation would use
 * a proper WebM muxer library to create valid WebM files.
 */
export function createWebMBlob(chunks: EncodedVideoChunk[], codec: string): Blob {
  // For simplicity, we'll use the basic blob creation
  // In production, you'd want to use a proper WebM muxer like webm-muxer
  const buffers: Uint8Array[] = [];

  for (const chunk of chunks) {
    const buffer = new Uint8Array(chunk.byteLength);
    chunk.copyTo(buffer);
    buffers.push(buffer);
  }

  // Determine MIME type based on codec
  const mimeType = codec.startsWith("vp") ? "video/webm" : "video/mp4";

  return new Blob(buffers as BlobPart[], { type: mimeType });
}

/**
 * Gets default encoder configuration for iProov capture
 * @param width Video width
 * @param height Video height
 * @returns VideoEncoderConfig with sensible defaults
 */
export function getDefaultEncoderConfig(width: number, height: number): VideoEncoderConfig {
  return {
    codec: DEFAULT_VIDEO_CONFIG.codec,
    width,
    height,
    bitrate: DEFAULT_VIDEO_CONFIG.bitrate,
    framerate: DEFAULT_VIDEO_CONFIG.framerate,
  };
}
