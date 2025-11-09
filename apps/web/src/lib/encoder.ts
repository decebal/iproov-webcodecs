import type { VideoEncoderConfig } from "@iproov/shared";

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

    // Flush encoder to ensure all frames are processed with timeout
    const flushPromise = encoder.flush();
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Encoder flush timeout after 15s")), 15000)
    );

    await Promise.race([flushPromise, timeoutPromise]);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to encode frames");
  }
}

/**
 * Creates a video blob from encoded chunks using Mediabunny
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
  framerate = 30
): Promise<Blob> {
  const { Output, BufferTarget, WebMOutputFormat, EncodedVideoPacketSource } = await import("mediabunny");

  // Create buffer target for output
  const target = new BufferTarget();

  // Create WebM output format
  const format = new WebMOutputFormat();

  // Create video source for VP8 encoded packets
  const videoSource = new EncodedVideoPacketSource("vp8");

  // Create output with format and target
  const output = new Output({
    format,
    target,
  });

  // Add video track with metadata
  output.addVideoTrack(videoSource, {
    frameRate: framerate,
  });

  // Start the output
  await output.start();

  // Add all encoded chunks as packets
  const { EncodedPacket } = await import("mediabunny");

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const data = new Uint8Array(chunk.byteLength);
    chunk.copyTo(data);

    // Convert timestamps from microseconds to seconds
    const timestampSeconds = chunk.timestamp / 1_000_000;
    const durationSeconds = (chunk.duration ?? 0) / 1_000_000;

    const packet = new EncodedPacket(
      data,
      chunk.type as "key" | "delta",
      timestampSeconds,
      durationSeconds
    );

    // For the first packet, we need to provide decoder config metadata
    if (i === 0) {
      await videoSource.add(packet, {
        decoderConfig: {
          codec: "vp8",
          codedWidth: width,
          codedHeight: height,
        },
      });
    } else {
      await videoSource.add(packet);
    }
  }

  // Finalize the output
  await output.finalize();

  // Get the buffer and create blob
  const arrayBuffer = target.buffer;
  if (!arrayBuffer) {
    throw new Error("Failed to create WebM buffer");
  }

  return new Blob([arrayBuffer], { type: "video/webm; codecs=vp8" });
}
