/**
 * Video Encoder Performance Benchmarks
 *
 * Benchmarks for WebCodecs VideoEncoder operations.
 * Measures encoding performance for different configurations.
 */

import { bench, run } from "mitata";

console.log("🎬 Video Encoder Benchmarks\n");

// Mock VideoEncoder for benchmarking (actual WebCodecs not available in Node/Bun)
class MockVideoEncoder {
  state = "configured";

  constructor(_config: { output: Function; error: Function }) {}

  configure(_config: {
    codec: string;
    width: number;
    height: number;
    bitrate: number;
    framerate: number;
  }) {
    this.state = "configured";
  }

  encode(_frame: unknown, _options?: { keyFrame?: boolean }) {
    // Simulate encoding work
    const buffer = new Uint8Array(1000);
    for (let i = 0; i < buffer.length; i++) {
      buffer[i] = Math.random() * 255;
    }
  }

  async flush() {
    return Promise.resolve();
  }

  close() {
    this.state = "closed";
  }
}

// Mock VideoFrame
class MockVideoFrame {
  timestamp: number;

  constructor(
    _canvas: unknown,
    options: { timestamp: number }
  ) {
    this.timestamp = options.timestamp;
  }

  close() {
    // Cleanup
  }
}

// Benchmark encoder configuration
bench("VideoEncoder.configure() - 1080p VP8", () => {
  const encoder = new MockVideoEncoder({
    output: () => {},
    error: () => {},
  });

  encoder.configure({
    codec: "vp8",
    width: 1920,
    height: 1080,
    bitrate: 2_000_000,
    framerate: 30,
  });
});

bench("VideoEncoder.configure() - 720p VP8", () => {
  const encoder = new MockVideoEncoder({
    output: () => {},
    error: () => {},
  });

  encoder.configure({
    codec: "vp8",
    width: 1280,
    height: 720,
    bitrate: 1_500_000,
    framerate: 30,
  });
});

// Benchmark frame encoding
bench("VideoEncoder.encode() - single frame", () => {
  const encoder = new MockVideoEncoder({
    output: () => {},
    error: () => {},
  });

  encoder.configure({
    codec: "vp8",
    width: 1920,
    height: 1080,
    bitrate: 2_000_000,
    framerate: 30,
  });

  const frame = new MockVideoFrame(null, { timestamp: 0 });
  encoder.encode(frame, { keyFrame: true });
  frame.close();
});

bench("VideoEncoder.encode() - 20 frames", async () => {
  const encoder = new MockVideoEncoder({
    output: () => {},
    error: () => {},
  });

  encoder.configure({
    codec: "vp8",
    width: 1920,
    height: 1080,
    bitrate: 2_000_000,
    framerate: 30,
  });

  for (let i = 0; i < 20; i++) {
    const frame = new MockVideoFrame(null, { timestamp: i * 33333 });
    const keyFrame = i % 10 === 0;
    encoder.encode(frame, { keyFrame });
    frame.close();
  }

  await encoder.flush();
});

// Benchmark cleanup
bench("VideoEncoder.close() + frame cleanup", () => {
  const encoder = new MockVideoEncoder({
    output: () => {},
    error: () => {},
  });

  encoder.configure({
    codec: "vp8",
    width: 1920,
    height: 1080,
    bitrate: 2_000_000,
    framerate: 30,
  });

  const frames: MockVideoFrame[] = [];
  for (let i = 0; i < 20; i++) {
    frames.push(new MockVideoFrame(null, { timestamp: i * 33333 }));
  }

  encoder.close();
  for (const frame of frames) {
    frame.close();
  }
});

await run();
