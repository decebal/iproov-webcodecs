/**
 * Flash Pattern Performance Benchmarks
 *
 * Benchmarks for flash pattern generation and sequence operations.
 * Uses mitata for accurate performance measurements.
 */

import { bench, run } from "mitata";
import type { FlashPattern } from "@iproov/shared";
import { FLASH_SEQUENCE, FRAME_COUNT } from "@iproov/shared/utils";

// Simulate flash pattern functions (imported from actual implementation in real scenario)
function createFlashPattern(): FlashPattern {
  return {
    states: FLASH_SEQUENCE,
    totalDuration: 10000,
    frameCount: FRAME_COUNT,
  };
}

function generateFlashSequence(pattern: FlashPattern) {
  return pattern.states.map((state, index) => ({
    state,
    timestamp: index * 500,
  }));
}

function getFlashStateAtTime(pattern: FlashPattern, timeMs: number) {
  if (timeMs < 0 || timeMs >= pattern.totalDuration) return null;
  const frameIndex = Math.floor(timeMs / 500);
  if (frameIndex < 0 || frameIndex >= pattern.states.length) return null;
  return pattern.states[frameIndex];
}

// Benchmark Suite
console.log("🔥 Flash Pattern Benchmarks\n");

bench("createFlashPattern()", () => {
  createFlashPattern();
});

bench("generateFlashSequence()", () => {
  const pattern = createFlashPattern();
  generateFlashSequence(pattern);
});

bench("getFlashStateAtTime() - start", () => {
  const pattern = createFlashPattern();
  getFlashStateAtTime(pattern, 0);
});

bench("getFlashStateAtTime() - middle", () => {
  const pattern = createFlashPattern();
  getFlashStateAtTime(pattern, 5000);
});

bench("getFlashStateAtTime() - end", () => {
  const pattern = createFlashPattern();
  getFlashStateAtTime(pattern, 9500);
});

bench("Full pattern generation + lookup (20 frames)", () => {
  const pattern = createFlashPattern();
  const sequence = generateFlashSequence(pattern);

  for (const item of sequence) {
    getFlashStateAtTime(pattern, item.timestamp);
  }
});

await run();
