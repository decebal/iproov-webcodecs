# WebCodecs Integration Architecture

**Last Updated**: 2025-11-08
**Status**: ✅ CURRENT
**Related**: [TDD Approach](./TDD_APPROACH.md) | [Component Design](./COMPONENT_DESIGN.md)

---

## Overview

This document describes the architecture and design decisions for integrating the WebCodecs API into the iProov camera capture feature.

## Browser Compatibility

### Supported Browsers

**✅ Google Chrome 94+** (Desktop & Android)
- Full WebCodecs API support
- Hardware-accelerated encoding when available
- Secure context (HTTPS) required for camera access

**❌ Not Supported**
- Firefox - No WebCodecs API
- Safari - No WebCodecs API
- Edge - No WebCodecs API (Chromium-based but lacks feature)

### Feature Detection

```typescript
// src/lib/camera.ts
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
```

**Location**: `src/lib/camera.ts:42-54`

## WebCodecs API Components

### 1. VideoEncoder

The core encoding component that compresses VideoFrames.

#### Configuration

```typescript
// src/lib/encoder.ts
const encoderConfig: VideoEncoderConfig = {
  codec: "vp8",              // VP8 codec (WebM compatible)
  width: 1920,               // Video width
  height: 1080,              // Video height
  bitrate: 2_000_000,        // 2 Mbps bitrate
  framerate: 30,             // 30 FPS (standard)
};
```

**Location**: `src/lib/encoder.ts:119-127`

#### Initialization

```typescript
const encoder = new VideoEncoder({
  output: (chunk: EncodedVideoChunk, metadata) => {
    // Handle encoded chunks
    chunksRef.current.push(chunk);
  },
  error: (error: Error) => {
    // Handle encoding errors
    setState(prev => ({ ...prev, error }));
  },
});

// Validate configuration support
const support = await VideoEncoder.isConfigSupported(encoderConfig);
if (!support.supported) {
  throw new Error("Encoder configuration not supported");
}

// Configure encoder
encoder.configure(encoderConfig);
```

**Location**: `src/lib/encoder.ts:17-38`

### 2. VideoFrame

Represents a single frame of video data.

#### Frame Creation

```typescript
// Create from HTMLVideoElement
const canvas = document.createElement("canvas");
canvas.width = video.videoWidth;
canvas.height = video.videoHeight;

const ctx = canvas.getContext("2d");
ctx.drawImage(video, 0, 0);

const frame = new VideoFrame(canvas, {
  timestamp: performance.now() * 1000, // Microseconds
});
```

**Location**: `src/hooks/use-iproov-capture.ts:41-53`

#### Frame Lifecycle

1. **Create** - From canvas/video element
2. **Encode** - Pass to VideoEncoder
3. **Close** - Release memory (important!)

```typescript
// Encode and close
encoder.encode(frame, { keyFrame: i % 10 === 0 });
frame.close(); // Must close to prevent memory leak
```

**Location**: `src/lib/encoder.ts:64-69`

### 3. EncodedVideoChunk

Output from VideoEncoder - compressed video data.

#### Chunk Properties

```typescript
interface EncodedVideoChunk {
  type: "key" | "delta";     // Keyframe or delta frame
  timestamp: number;          // Presentation timestamp
  duration?: number;          // Frame duration
  byteLength: number;         // Compressed size
  copyTo(dest: ArrayBuffer): void;  // Extract data
}
```

#### Creating Video Blob

```typescript
export function createVideoBlob(chunks: EncodedVideoChunk[]): Blob {
  const buffers: Uint8Array[] = [];

  for (const chunk of chunks) {
    const buffer = new Uint8Array(chunk.byteLength);
    chunk.copyTo(buffer);
    buffers.push(buffer);
  }

  return new Blob(buffers as BlobPart[], { type: "video/webm" });
}
```

**Location**: `src/lib/encoder.ts:75-91`

## Frame Capture Architecture

### Timing Precision

The requirement is to capture frames at **exact moments** synchronized with screen flashes, not at arbitrary fixed intervals.

#### Flash Pattern Timing

```typescript
// Pattern: 0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1
const FLASH_SEQUENCE: FlashState[] = [
  0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1,
];

// 20 frames, 500ms each = 10 seconds
const FRAME_INTERVAL_MS = 500;
const TOTAL_DURATION_MS = 10000;
```

**Location**: `src/lib/flash-pattern.ts:8-16`

#### Synchronized Capture

```typescript
// Generate flash sequence with timestamps
const sequence = generateFlashSequence(pattern);
// Returns: [
//   { state: 0, timestamp: 0 },
//   { state: 0, timestamp: 500 },
//   { state: 1, timestamp: 1000 },
//   ...
// ]

// Capture frames synchronized with flashes
for (const { state: flashState, timestamp } of sequence) {
  // 1. Update screen flash
  setCurrentFlashState(flashState);

  // 2. Wait for next interval
  await new Promise(r => setTimeout(r, 500));

  // 3. Capture frame at this exact moment
  const frame = captureFrame(flashState);
  if (frame) framesRef.current.push(frame);
}
```

**Location**: `src/hooks/use-iproov-capture.ts:123-137`

### Camera Stream Processing

```
MediaStream → HTMLVideoElement → Canvas → VideoFrame → Encoder
```

#### 1. Camera Access

```typescript
const stream = await navigator.mediaDevices.getUserMedia({
  video: {
    facingMode: "user",      // Front-facing
    width: { ideal: 1920 },
    height: { ideal: 1080 },
  },
  audio: false,
});
```

**Location**: `src/lib/camera.ts:68-78`

#### 2. Video Element Setup

```typescript
const video = document.createElement("video");
video.srcObject = stream;
video.autoplay = true;
video.playsInline = true;

await new Promise<void>(resolve => {
  video.onloadedmetadata = () => {
    video.play();
    resolve();
  };
});
```

**Location**: `src/hooks/use-iproov-capture.ts:85-95`

#### 3. Frame Extraction

```typescript
function captureFrame(flashState: FlashState): VideoFrame | null {
  const canvas = document.createElement("canvas");
  const video = videoElementRef.current;

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0);

  return new VideoFrame(canvas, {
    timestamp: performance.now() * 1000,
  });
}
```

**Location**: `src/hooks/use-iproov-capture.ts:38-54`

## Encoding Strategy

### Codec Selection: VP8

**Why VP8?**
- ✅ Native WebCodecs support in Chrome
- ✅ WebM container compatibility
- ✅ Good compression ratio
- ✅ Hardware acceleration available
- ✅ Royalty-free codec

**Alternatives Considered:**
- VP9 - Better compression but slower encoding
- H.264 - Patent-encumbered, licensing required
- AV1 - Best compression but limited hardware support

### Encoding Parameters

```typescript
{
  codec: "vp8",
  width: 1920,
  height: 1080,
  bitrate: 2_000_000,    // 2 Mbps - good quality for 1080p
  framerate: 30,         // Standard frame rate
}
```

### Keyframe Strategy

```typescript
for (let i = 0; i < frames.length; i++) {
  const keyFrame = i % 10 === 0;  // Keyframe every 10 frames
  encoder.encode(frame, { keyFrame });
}
```

**Rationale**:
- Every 10th frame is a keyframe
- Allows seeking in video
- Balances compression vs. seekability
- For 20 frames: 2 keyframes total

**Location**: `src/lib/encoder.ts:64-67`

## Performance Considerations

### Memory Management

**Critical**: VideoFrames must be explicitly closed to prevent memory leaks.

```typescript
// ❌ WRONG - Memory leak
encoder.encode(frame);

// ✅ CORRECT - Properly managed
encoder.encode(frame);
frame.close();  // Release frame memory
```

### Frame Rate

- **Capture Rate**: 2 FPS (20 frames / 10 seconds)
- **Encoder Frame Rate**: 30 FPS (config)
- **Performance**: Very light load, no performance concerns

### Hardware Acceleration

WebCodecs automatically uses hardware encoding when available:
- Most modern GPUs support VP8 hardware encoding
- Falls back to software encoding if unavailable
- No configuration needed - handled by browser

## Resource Cleanup

### Cleanup Sequence

```typescript
// 1. Stop camera
if (streamRef.current) {
  streamRef.current.getTracks().forEach(track => track.stop());
  streamRef.current = null;
}

// 2. Close encoder
if (encoderRef.current) {
  encoderRef.current.close();
  encoderRef.current = null;
}

// 3. Close remaining frames
for (const frame of framesRef.current) {
  frame.close();
}
framesRef.current = [];
```

**Location**: `src/hooks/use-iproov-capture.ts:164-183`

### Cleanup Triggers

1. **After successful capture** - Automatic
2. **On error** - In error handler
3. **Manual stop** - User clicks stop button
4. **Component unmount** - React cleanup

## Error Handling

### Error Types

1. **Camera Access Denied**
```typescript
try {
  const stream = await requestCameraAccess();
} catch (error) {
  if (error.name === "NotAllowedError") {
    throw new Error("User denied camera permission");
  }
  throw error;
}
```

2. **Unsupported Configuration**
```typescript
const support = await VideoEncoder.isConfigSupported(config);
if (!support.supported) {
  throw new Error("Encoder configuration not supported");
}
```

3. **Encoding Errors**
```typescript
const encoder = new VideoEncoder({
  output: onChunk,
  error: (error) => {
    setState(prev => ({ ...prev, error }));
  },
});
```

## Testing Strategy

### Mocking WebCodecs

```typescript
// src/lib/test/setup.ts
global.VideoEncoder = class VideoEncoder {
  state = "configured";

  static async isConfigSupported(_config) {
    return { supported: true };
  }

  configure(_config) {
    this.state = "configured";
  }

  encode(_frame) {}

  close() {
    this.state = "closed";
  }
};
```

**Location**: `src/lib/test/setup.ts:6-19`

### E2E Testing

Playwright with fake camera feed:

```typescript
// playwright.config.ts
use: {
  permissions: ["camera"],
  launchOptions: {
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      "--enable-features=WebCodecs",
    ],
  },
}
```

**Location**: `playwright.config.ts:13-24`

## Future Enhancements

### WebM Muxer

Currently creating simple blob - future improvement:

```typescript
// Use proper WebM muxer library
import { Muxer, ArrayBufferTarget } from "webm-muxer";

const muxer = new Muxer({
  target: new ArrayBufferTarget(),
  video: {
    codec: "V_VP8",
    width: 1920,
    height: 1080,
  },
});

// Add encoded chunks
for (const chunk of chunks) {
  muxer.addVideoChunk(chunk);
}

const blob = muxer.finalize();
```

### Codec Options

Could support multiple codecs:

```typescript
const SUPPORTED_CODECS = ["vp8", "vp9", "av01"];

async function selectBestCodec(): Promise<string> {
  for (const codec of SUPPORTED_CODECS) {
    const support = await VideoEncoder.isConfigSupported({ codec, ... });
    if (support.supported) return codec;
  }
  throw new Error("No supported codec found");
}
```

## References

- [WebCodecs API Spec](https://w3c.github.io/webcodecs/)
- [Chrome WebCodecs Guide](https://developer.chrome.com/docs/web-platform/best-practices/webcodecs)
- [MDN WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API)
- [VP8 Codec](https://en.wikipedia.org/wiki/VP8)

---

**Navigation**: [INDEX](../INDEX.md) | [TDD Approach](./TDD_APPROACH.md) | [Component Design](./COMPONENT_DESIGN.md)
