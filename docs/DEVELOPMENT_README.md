# iProov Web SDK Technical Evaluation

A production-ready implementation of camera capture with precise frame control using the WebCodecs API, built with Next.js 14, TypeScript, and following Test-Driven Development principles.

## Overview

This project demonstrates:
- **Precise Frame Control**: Programmatic control over which video frames are captured from the camera stream
- **WebCodecs Integration**: Native browser encoding using the WebCodecs API (VP8 codec)
- **Synchronized Flash Pattern**: 20 frames captured over 10 seconds with alternating black/white screen illumination
- **Test-Driven Development**: Comprehensive test suite with 39 passing unit tests and E2E tests
- **Production Quality**: TypeScript strict mode, code formatting, and build optimization

## Requirements

- **Bun**: >= 1.1.26 (package manager & JavaScript runtime)
- **Browser**: Google Chrome 94+ (desktop or Android) with WebCodecs support

> **Note**: This project uses Bun exclusively as both package manager and runtime. Node.js is not required.

## Browser Compatibility

This feature **only works in Google Chrome** (v94+) as it requires:
- WebCodecs API support
- Camera access via getUserMedia
- HTTPS/secure context (for camera permissions)

Other browsers (Firefox, Safari, Edge) do not currently support WebCodecs and will show a "Browser Not Supported" message.

## Project Structure

```
iproov/
├── apps/
│   └── web/                          # Next.js web application
│       ├── src/
│       │   ├── app/                  # Next.js 14 App Router
│       │   │   ├── page.tsx          # Main page
│       │   │   ├── layout.tsx        # Root layout
│       │   │   └── globals.css       # Global styles
│       │   ├── components/
│       │   │   └── iproov-camera.tsx # Camera capture component
│       │   ├── hooks/
│       │   │   └── use-iproov-capture.ts # Capture logic hook
│       │   ├── lib/
│       │   │   ├── flash-pattern.ts  # Flash sequence logic
│       │   │   ├── camera.ts         # Camera utilities
│       │   │   ├── encoder.ts        # WebCodecs encoding
│       │   │   └── test/             # Test utilities
│       │   └── types/
│       │       └── iproov.ts         # TypeScript definitions
│       ├── vitest.config.ts          # Vitest configuration
│       └── package.json
├── e2e/
│   └── iproov-capture.spec.ts        # Playwright E2E tests
├── playwright.config.ts               # Playwright configuration
├── turbo.json                         # Turborepo build config
├── biome.json                         # Code formatter/linter
└── package.json                       # Root workspace config
```

## Quick Start

### Installation

```bash
# Install dependencies
bun install

# Install web app dependencies
cd apps/web
bun install
```

### Development

```bash
# Start development server (from project root OR apps/web)
cd apps/web
bun run dev

# Open browser
open https://localhost:3000
```

**Important**: The app must be accessed via `https://localhost:3000` (secure context) for camera access to work.

### Testing

```bash
# Run unit tests (from apps/web)
bun run test

# Run unit tests in watch mode
bun run test:watch

# Run type checking
bun run typecheck

# Run linting
bun run lint

# Install Playwright browsers (first time only)
bunx playwright install chromium

# Run E2E tests (from project root)
bun run test:e2e
```

### Production Build

```bash
# Build for production (from apps/web)
bun run build

# Start production server
bun run start
```

## Feature Implementation

### Flash Pattern Sequence

The application implements the required flash pattern:
```
0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1
```

- **0** = Black screen
- **1** = White screen
- **Duration**: 10 seconds total
- **Frame Count**: 20 frames (500ms interval)
- **Balance**: 10 black frames, 10 white frames

### Camera Configuration

```typescript
{
  facingMode: "user",        // Front-facing camera
  width: { ideal: 1920 },    // Prefer 1080p
  height: { ideal: 1080 },
}
```

### Video Encoding

```typescript
{
  codec: "vp8",              // VP8 codec (WebM)
  bitrate: 2_000_000,        // 2 Mbps
  framerate: 30,             // 30 FPS
}
```

## Test Coverage

### Unit Tests (39 tests - All Passing)

**Flash Pattern Tests (18 tests)**:
- Pattern creation and validation
- Sequence generation
- Flash state timing
- Black/white balance verification

**Camera Tests (11 tests)**:
- Camera constraints generation
- Device selection logic
- WebCodecs support detection
- Permission handling

**Encoder Tests (10 tests)**:
- Encoder configuration
- Frame encoding
- Video blob creation
- Error handling

### E2E Tests (Playwright)

- Application rendering
- Browser support detection
- Capture flow
- Video playback verification
- Error handling
- Resource cleanup

## Development Approach

### Test-Driven Development (TDD)

This project was built following strict TDD principles:

1. **Red**: Write failing tests first
2. **Green**: Implement minimal code to pass tests
3. **Refactor**: Improve code quality while keeping tests green

Example from `flash-pattern.test.ts`:
```typescript
// 1. Red - Write test
it("should create pattern with 20 states", () => {
  const pattern = createFlashPattern();
  expect(pattern.states).toHaveLength(20);
});

// 2. Green - Implement
export function createFlashPattern(): FlashPattern {
  return {
    states: FLASH_SEQUENCE,
    totalDuration: 10000,
    frameCount: 20,
  };
}

// 3. Refactor - Extract constants
const FLASH_SEQUENCE: FlashState[] = [
  0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1,
];
```

### Code Quality

- **TypeScript Strict Mode**: Full type safety
- **Biome**: Fast formatting and linting
- **No Console Errors**: Clean runtime execution
- **Resource Management**: Proper cleanup of camera and encoder

## How It Works

### Capture Flow

1. **Camera Access**: Request front-facing camera at highest resolution
2. **Flash Sequence**: Display alternating black/white background (20 states × 500ms)
3. **Frame Capture**: Capture VideoFrame at each flash state
4. **Encoding**: Encode frames using WebCodecs VideoEncoder
5. **Display**: Create video blob and display in video player
6. **Cleanup**: Stop camera, close encoder, release resources

### Key Components

**useIProovCapture Hook** (`use-iproov-capture.ts`):
- Manages capture state
- Orchestrates camera, flashing, and encoding
- Handles resource cleanup

**IProovCamera Component** (`iproov-camera.tsx`):
- User interface
- Progress tracking
- Video playback
- Error display

**Flash Pattern** (`flash-pattern.ts`):
- Predefined sequence generation
- Timing calculations
- Pattern validation

**Camera Utilities** (`camera.ts`):
- getUserMedia configuration
- Device selection
- WebCodecs support detection

**Encoder** (`encoder.ts`):
- VideoEncoder configuration
- Frame encoding
- Video blob creation

## Debugging

### Common Issues

**Camera not accessible:**
- Ensure HTTPS/secure context
- Check browser permissions
- Verify Chrome version (v94+)

**WebCodecs not supported:**
- Update to latest Chrome
- Check chrome://flags for WebCodecs

**Tests failing:**
```bash
# Clean install
rm -rf node_modules
bun install
cd apps/web
bun install

# Run tests
bun run test
```

**Build errors:**
```bash
# Type check
bun run typecheck

# Lint
bun run lint

# Clean build
rm -rf .next
bun run build
```

## Performance Considerations

- **Frame Rate**: 2 FPS (20 frames / 10 seconds) - very light load
- **Encoding**: Native WebCodecs encoder (hardware-accelerated when available)
- **Memory**: Frames closed immediately after encoding
- **Network**: Zero - all processing is local

## Security & Privacy

- **Local Processing**: No data sent to servers
- **Camera Access**: Requested only when needed
- **Resource Cleanup**: Camera stopped immediately after capture
- **Secure Context**: HTTPS required for camera access
- **Permissions**: Standard browser camera permission flow

## Future Enhancements

Potential improvements (not implemented in this evaluation):

1. **WebM Muxer**: Use proper WebM container format library
2. **Codec Selection**: Support for VP9, AV1, H.264
3. **Quality Settings**: User-adjustable bitrate/resolution
4. **Frame Analysis**: Compare black vs white frame quality
5. **Export Options**: Download video file
6. **Mobile Optimization**: Better mobile UI/UX
7. **Multiple Browsers**: Polyfills for WebCodecs
8. **Progress Indicators**: More detailed capture progress

## Definition of Done

✅ All requirements met:
- [x] Chrome-only, WebCodecs support detected
- [x] Camera access with front-facing preference
- [x] Full-screen black/white flash mechanism
- [x] 20 frames captured in predefined pattern (10s duration)
- [x] WebCodecs encoding of all frames
- [x] Display encoded video to user
- [x] Graceful resource cleanup

✅ Quality standards met:
- [x] TDD approach with Red-Green-Refactor
- [x] 39 unit tests passing
- [x] E2E tests with Playwright
- [x] TypeScript strict mode, no errors
- [x] Biome linting passing
- [x] Production build successful
- [x] No console errors
- [x] Code well-documented

## License

This is a technical evaluation project.

## Contact

For questions about this implementation, please refer to the code comments and test files for detailed explanations of each feature.
