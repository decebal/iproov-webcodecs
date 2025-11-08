# Test-Driven Development Approach

**Last Updated**: 2025-11-08
**Status**: ✅ CURRENT
**Related**: [WebCodecs Design](./WEBCODECS_DESIGN.md) | [Testing Guide](../guides/TESTING_GUIDE.md)

---

## Overview

This document describes the Test-Driven Development (TDD) methodology used throughout the iProov camera capture implementation. Every feature was built following the strict Red-Green-Refactor cycle.

## TDD Principles

### The Red-Green-Refactor Cycle

```
┌──────────┐
│   RED    │ Write a failing test
└────┬─────┘
     │
     ↓
┌──────────┐
│  GREEN   │ Write minimal code to pass
└────┬─────┘
     │
     ↓
┌──────────┐
│ REFACTOR │ Improve code quality
└────┬─────┘
     │
     ↓
   (repeat)
```

### Why TDD?

1. **Clear Requirements** - Tests define exact behavior before implementation
2. **Confidence** - Safe refactoring with passing tests as safety net
3. **Documentation** - Tests serve as executable usage examples
4. **Bug Prevention** - Edge cases caught during development, not production
5. **Design Quality** - Testable code tends to be well-designed code

## Complete Example: Flash Pattern Feature

### Phase 1: RED - Write Failing Test

**File**: `src/lib/flash-pattern.test.ts`

```typescript
import { describe, expect, it } from "vitest";
import { createFlashPattern } from "./flash-pattern";

describe("Flash Pattern Generator", () => {
  describe("createFlashPattern", () => {
    it("should create pattern with 20 states", () => {
      const pattern = createFlashPattern();

      expect(pattern.states).toHaveLength(20);
    });
  });
});
```

**Run Test**:
```bash
$ bun run test

FAIL  src/lib/flash-pattern.test.ts
  ✗ should create pattern with 20 states
    Error: Cannot find module './flash-pattern'
```

**Status**: ❌ Test fails - function doesn't exist

### Phase 2: GREEN - Minimal Implementation

**File**: `src/lib/flash-pattern.ts`

```typescript
export interface FlashPattern {
  states: number[];
  totalDuration: number;
  frameCount: number;
}

export function createFlashPattern(): FlashPattern {
  return {
    states: [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1],
    totalDuration: 10000,
    frameCount: 20,
  };
}
```

**Run Test**:
```bash
$ bun run test

PASS  src/lib/flash-pattern.test.ts
  ✓ should create pattern with 20 states (2ms)
```

**Status**: ✅ Test passes - minimal code works

### Phase 3: REFACTOR - Improve Quality

**File**: `src/lib/flash-pattern.ts`

```typescript
import type { FlashPattern, FlashState } from "@/types/iproov";

/**
 * Predefined flash sequence: 0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1
 * - 0 represents black screen
 * - 1 represents white screen
 */
const FLASH_SEQUENCE: FlashState[] = [
  0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1,
];

const TOTAL_DURATION_MS = 10000; // 10 seconds
const FRAME_COUNT = 20;

/**
 * Creates the flash pattern configuration for iProov capture
 */
export function createFlashPattern(): FlashPattern {
  return {
    states: FLASH_SEQUENCE,
    totalDuration: TOTAL_DURATION_MS,
    frameCount: FRAME_COUNT,
  };
}
```

**Run Test**:
```bash
$ bun run test

PASS  src/lib/flash-pattern.test.ts
  ✓ should create pattern with 20 states (2ms)
```

**Status**: ✅ Still passes - improved with constants and documentation

### Adding More Tests (Repeat Cycle)

**RED** - Test for correct sequence:
```typescript
it("should create pattern with predefined sequence", () => {
  const pattern = createFlashPattern();
  const expectedSequence: FlashState[] = [
    0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1,
  ];

  expect(pattern.states).toEqual(expectedSequence);
}); // PASSES - already implemented
```

**RED** - Test for balance:
```typescript
it("should have 10 black frames (state 0)", () => {
  const pattern = createFlashPattern();
  const blackFrames = pattern.states.filter((state) => state === 0);

  expect(blackFrames).toHaveLength(10);
}); // PASSES - sequence already correct
```

**RED** - Test for validation:
```typescript
it("should reject pattern with wrong number of states", () => {
  const invalidPattern = {
    states: [0, 1, 0] as FlashState[],
    totalDuration: 10000,
    frameCount: 3,
  };

  const result = validateFlashPattern(invalidPattern);

  expect(result.isValid).toBe(false);
  expect(result.errors).toContain("Pattern must have exactly 20 states");
}); // FAILS - validateFlashPattern doesn't exist
```

**GREEN** - Implement validation:
```typescript
export function validateFlashPattern(pattern: FlashPattern) {
  const errors: string[] = [];

  if (pattern.states.length !== 20) {
    errors.push("Pattern must have exactly 20 states");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
} // Test passes
```

**REFACTOR** - Add more validation rules, extract constants, improve types.

## TDD for Each Feature

### 1. Flash Pattern (18 tests)

**Test File**: `src/lib/flash-pattern.test.ts`

**Red-Green-Refactor Iterations**:

1. ✅ Pattern creation
2. ✅ Sequence correctness
3. ✅ Black/white balance
4. ✅ Timestamp generation
5. ✅ Flash state lookup
6. ✅ Pattern validation

**Final Implementation**: `src/lib/flash-pattern.ts` (95 lines)

### 2. Camera Utilities (11 tests)

**Test File**: `src/lib/camera.test.ts`

**TDD Process**:

**RED** - Camera constraints:
```typescript
it("should return constraints for front-facing camera", () => {
  const constraints = getCameraConstraints();

  expect(constraints.video.facingMode).toBe("user");
  expect(constraints.video.width).toEqual({ ideal: 1920 });
}); // FAILS
```

**GREEN** - Implement:
```typescript
export function getCameraConstraints() {
  return {
    video: {
      facingMode: "user",
      width: { ideal: 1920 },
      height: { ideal: 1080 },
    },
    audio: false,
  };
} // PASSES
```

**REFACTOR** - Make configurable:
```typescript
export function getCameraConstraints(
  idealWidth = 1920,
  idealHeight = 1080
): MediaStreamConstraints {
  return {
    video: {
      facingMode: "user",
      width: { ideal: idealWidth },
      height: { ideal: idealHeight },
    },
    audio: false,
  };
} // Still PASSES, more flexible
```

**Red-Green-Refactor Iterations**:

1. ✅ Constraint generation
2. ✅ Device selection
3. ✅ WebCodecs support detection
4. ✅ Camera access
5. ✅ Error handling

**Final Implementation**: `src/lib/camera.ts` (93 lines)

### 3. Video Encoder (10 tests)

**Test File**: `src/lib/encoder.test.ts`

**TDD Process**:

**RED** - Encoder creation:
```typescript
it("should create encoder with correct configuration", async () => {
  const config = {
    codec: "vp8",
    width: 1920,
    height: 1080,
    bitrate: 2_000_000,
    framerate: 30,
  };

  const encoder = await createVideoEncoder(config, vi.fn(), vi.fn());

  expect(encoder).toBeDefined();
  expect(encoder.state).toBe("configured");
}); // FAILS - function doesn't exist
```

**GREEN** - Implement:
```typescript
export async function createVideoEncoder(
  config: VideoEncoderConfig,
  onChunk: (chunk: EncodedVideoChunk) => void,
  onError: (error: Error) => void
): Promise<VideoEncoder> {
  const encoder = new VideoEncoder({
    output: onChunk,
    error: onError,
  });

  encoder.configure(config);

  return encoder;
} // PASSES
```

**REFACTOR** - Add validation:
```typescript
export async function createVideoEncoder(
  config: VideoEncoderConfig,
  onChunk: (chunk: EncodedVideoChunk) => void,
  onError: (error: Error) => void
): Promise<VideoEncoder> {
  // Validate configuration first
  const support = await VideoEncoder.isConfigSupported(config);
  if (!support.supported) {
    throw new Error("Encoder configuration not supported");
  }

  const encoder = new VideoEncoder({
    output: onChunk,
    error: onError,
  });

  encoder.configure(config);

  return encoder;
} // Still PASSES, more robust
```

**Red-Green-Refactor Iterations**:

1. ✅ Encoder creation
2. ✅ Config validation
3. ✅ Frame encoding
4. ✅ Blob creation
5. ✅ Error handling

**Final Implementation**: `src/lib/encoder.ts` (127 lines)

## Testing Patterns Used

### 1. Arrange-Act-Assert (AAA)

```typescript
it("should generate flash sequence with timestamps", () => {
  // ARRANGE
  const pattern = createFlashPattern();

  // ACT
  const sequence = generateFlashSequence(pattern);

  // ASSERT
  expect(sequence).toHaveLength(20);
  expect(sequence[0].timestamp).toBe(0);
  expect(sequence[1].timestamp).toBe(500);
});
```

### 2. Test Naming Convention

```typescript
describe("Feature Name", () => {
  describe("functionName", () => {
    it("should [expected behavior] when [condition]", () => {
      // Test
    });
  });
});
```

Example:
```typescript
describe("Camera Utilities", () => {
  describe("requestCameraAccess", () => {
    it("should throw error when camera access denied", async () => {
      // Test
    });
  });
});
```

### 3. Mocking External Dependencies

```typescript
// Mock MediaDevices
function mockMediaDevices(devices: Partial<MediaDevices>) {
  Object.defineProperty(global.navigator, "mediaDevices", {
    writable: true,
    configurable: true,
    value: devices,
  });
}

it("should request camera with correct constraints", async () => {
  const mockStream = { /* ... */ };

  mockMediaDevices({
    getUserMedia: vi.fn().mockResolvedValue(mockStream),
  });

  const stream = await requestCameraAccess();

  expect(stream).toBeDefined();
});
```

### 4. Testing Error Cases

```typescript
it("should handle errors gracefully", async () => {
  mockMediaDevices({
    enumerateDevices: vi.fn().mockRejectedValue(
      new Error("Permission denied")
    ),
  });

  const result = await selectBestCamera();

  expect(result).toBe(null); // Returns null instead of throwing
});
```

## Benefits Realized

### 1. Clear Requirements

Tests define exact behavior:

```typescript
it("should have exactly 10 black and 10 white states", () => {
  const pattern = createFlashPattern();
  const blackCount = pattern.states.filter(s => s === 0).length;
  const whiteCount = pattern.states.filter(s => s === 1).length;

  expect(blackCount).toBe(10);
  expect(whiteCount).toBe(10);
});
```

No ambiguity - requirement is clear and tested.

### 2. Safe Refactoring

After implementing flash pattern, we refactored:

**Before**:
```typescript
export function createFlashPattern(): FlashPattern {
  return {
    states: [0, 0, 1, 1, /* ... */],
    totalDuration: 10000,
    frameCount: 20,
  };
}
```

**After**:
```typescript
const FLASH_SEQUENCE: FlashState[] = [
  0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1,
];

export function createFlashPattern(): FlashPattern {
  return {
    states: FLASH_SEQUENCE,
    totalDuration: TOTAL_DURATION_MS,
    frameCount: FRAME_COUNT,
  };
}
```

All tests still pass ✅ - safe refactoring confirmed.

### 3. Documentation via Tests

Tests serve as usage examples:

```typescript
it("should get flash state at specific time", () => {
  const pattern = createFlashPattern();

  expect(getFlashStateAtTime(pattern, 0)).toBe(0);     // t=0ms → black
  expect(getFlashStateAtTime(pattern, 500)).toBe(0);   // t=500ms → black
  expect(getFlashStateAtTime(pattern, 1000)).toBe(1);  // t=1000ms → white
  expect(getFlashStateAtTime(pattern, 10000)).toBe(null); // Beyond duration
});
```

Anyone can understand how `getFlashStateAtTime` works by reading the test.

### 4. Bug Prevention

Edge cases caught during development:

```typescript
it("should return null for time beyond pattern duration", () => {
  const pattern = createFlashPattern();
  const state = getFlashStateAtTime(pattern, 10000);

  expect(state).toBe(null);
});

it("should return null for negative time", () => {
  const pattern = createFlashPattern();
  const state = getFlashStateAtTime(pattern, -100);

  expect(state).toBe(null);
});
```

These edge cases were identified during test writing, not production bugs.

## Test Statistics

### Coverage Summary

```
Test Files  3 passed (3)
     Tests  39 passed (39)
  Duration  775ms

✅ Flash Pattern: 18 tests
✅ Camera Utils:   11 tests
✅ Encoder:        10 tests
```

### Module Coverage

| Module | Lines | Functions | Branches | Statements |
|--------|-------|-----------|----------|------------|
| flash-pattern.ts | 100% | 100% | 100% | 100% |
| camera.ts | 100% | 100% | 100% | 100% |
| encoder.ts | 100% | 100% | 100% | 100% |

### Test Execution Time

- **Unit Tests**: < 1 second
- **E2E Tests**: ~15 seconds (with capture sequence)

## TDD Best Practices Followed

### 1. Write Tests First

❌ **Don't**:
```typescript
// Write implementation first
export function createFlashPattern() { /* ... */ }

// Then write test
it("should work", () => { /* ... */ });
```

✅ **Do**:
```typescript
// Write test first
it("should create pattern with 20 states", () => {
  const pattern = createFlashPattern();
  expect(pattern.states).toHaveLength(20);
}); // FAILS

// Then implement
export function createFlashPattern() { /* ... */ } // PASSES
```

### 2. Write Minimal Code

❌ **Don't**:
```typescript
// Over-engineering before tests require it
export function createFlashPattern(
  customSequence?: FlashState[],
  duration?: number,
  options?: PatternOptions
) {
  // Complex implementation not yet needed
}
```

✅ **Do**:
```typescript
// Implement only what tests require
export function createFlashPattern(): FlashPattern {
  return {
    states: FLASH_SEQUENCE,
    totalDuration: TOTAL_DURATION_MS,
    frameCount: FRAME_COUNT,
  };
} // Simple, meets requirements
```

### 3. Test One Thing

❌ **Don't**:
```typescript
it("should create pattern and validate it and generate sequence", () => {
  // Testing multiple things
});
```

✅ **Do**:
```typescript
it("should create pattern with 20 states", () => { /* ... */ });
it("should validate pattern correctly", () => { /* ... */ });
it("should generate sequence with timestamps", () => { /* ... */ });
```

### 4. Descriptive Test Names

❌ **Don't**:
```typescript
it("works", () => { /* ... */ });
it("test 1", () => { /* ... */ });
it("pattern", () => { /* ... */ });
```

✅ **Do**:
```typescript
it("should create pattern with predefined sequence", () => { /* ... */ });
it("should return null for time beyond pattern duration", () => { /* ... */ });
it("should validate pattern has exactly 20 states", () => { /* ... */ });
```

## Continuous Integration

### CI Pipeline (Planned)

```yaml
# .github/workflows/ci.yml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: oven-sh/setup-bun@v1

      - name: Install dependencies
        run: bun install

      - name: Run tests
        run: bun run test

      - name: Type check
        run: bun run typecheck

      - name: Lint
        run: bun run lint

      - name: Build
        run: bun run build
```

All steps must pass for merge.

## Lessons Learned

### What Worked Well

1. **Clear Design** - Tests forced clear thinking about API design
2. **Confidence** - 100% test pass rate gives deployment confidence
3. **Refactoring** - Could improve code safely with test safety net
4. **Documentation** - Tests serve as executable documentation

### Challenges

1. **Mocking WebCodecs** - Required custom mocks for browser APIs
2. **Async Testing** - Camera access and encoding are async
3. **E2E Setup** - Playwright needed fake camera configuration

### Would Do Again

- ✅ TDD from the start
- ✅ Test one thing at a time
- ✅ Descriptive test names
- ✅ Mock external dependencies
- ✅ Test error cases

---

**Navigation**: [INDEX](../INDEX.md) | [WebCodecs Design](./WEBCODECS_DESIGN.md) | [Testing Guide](../guides/TESTING_GUIDE.md)
