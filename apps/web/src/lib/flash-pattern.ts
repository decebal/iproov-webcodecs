import type { FlashPattern, FlashState } from "@iproov/shared";
import {
  FLASH_SEQUENCE,
  TOTAL_DURATION_MS,
  FRAME_COUNT,
  FRAME_INTERVAL_MS,
} from "@iproov/shared/utils";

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

/**
 * Generates a sequence of flash states with timestamps
 */
export function generateFlashSequence(pattern: FlashPattern) {
  return pattern.states.map((state, index) => ({
    state,
    timestamp: index * FRAME_INTERVAL_MS,
  }));
}

/**
 * Gets the flash state at a specific time in the pattern
 * @param pattern The flash pattern
 * @param timeMs Time in milliseconds from start
 * @returns Flash state (0 or 1) or null if time is out of range
 */
export function getFlashStateAtTime(pattern: FlashPattern, timeMs: number): FlashState | null {
  // Validate time is within pattern duration
  if (timeMs < 0 || timeMs >= pattern.totalDuration) {
    return null;
  }

  // Calculate which frame this time corresponds to
  const frameIndex = Math.floor(timeMs / FRAME_INTERVAL_MS);

  // Ensure frame index is within bounds
  if (frameIndex < 0 || frameIndex >= pattern.states.length) {
    return null;
  }

  return pattern.states[frameIndex];
}

/**
 * Validation result for flash patterns
 */
export interface FlashPatternValidation {
  isValid: boolean;
  errors: string[];
}

/**
 * Validates a flash pattern configuration
 */
export function validateFlashPattern(pattern: FlashPattern): FlashPatternValidation {
  const errors: string[] = [];

  // Check state count
  if (pattern.states.length !== 20) {
    errors.push("Pattern must have exactly 20 states");
  }

  // Check black/white balance
  const blackCount = pattern.states.filter((s) => s === 0).length;
  const whiteCount = pattern.states.filter((s) => s === 1).length;

  if (blackCount !== 10 || whiteCount !== 10) {
    errors.push("Pattern must have exactly 10 black and 10 white states");
  }

  // Check duration
  if (pattern.totalDuration !== TOTAL_DURATION_MS) {
    errors.push("Total duration must be 10000ms (10 seconds)");
  }

  // Check frame count matches states length
  if (pattern.frameCount !== pattern.states.length) {
    errors.push("Frame count must match states length");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
