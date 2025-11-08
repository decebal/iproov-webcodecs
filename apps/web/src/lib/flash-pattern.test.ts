import { describe, expect, it } from "bun:test";
import {
  createFlashPattern,
  generateFlashSequence,
  getFlashStateAtTime,
  validateFlashPattern,
} from "./flash-pattern";
import type { FlashState } from "@iproov/shared";

describe("Flash Pattern Generator", () => {
  describe("createFlashPattern", () => {
    it("should create a flash pattern with correct defaults", () => {
      const pattern = createFlashPattern();

      expect(pattern.states).toHaveLength(20);
      expect(pattern.totalDuration).toBe(10000); // 10 seconds in ms
      expect(pattern.frameCount).toBe(20);
    });

    it("should create pattern with predefined sequence: 0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1 0 0 1 1", () => {
      const pattern = createFlashPattern();
      const expectedSequence: FlashState[] = [
        0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1,
      ];

      expect(pattern.states).toEqual(expectedSequence);
    });

    it("should have 10 black frames (state 0)", () => {
      const pattern = createFlashPattern();
      const blackFrames = pattern.states.filter((state) => state === 0);

      expect(blackFrames).toHaveLength(10);
    });

    it("should have 10 white frames (state 1)", () => {
      const pattern = createFlashPattern();
      const whiteFrames = pattern.states.filter((state) => state === 1);

      expect(whiteFrames).toHaveLength(10);
    });
  });

  describe("generateFlashSequence", () => {
    it("should generate timestamps for each flash state", () => {
      const pattern = createFlashPattern();
      const sequence = generateFlashSequence(pattern);

      expect(sequence).toHaveLength(20);
      expect(sequence[0].timestamp).toBe(0);
      expect(sequence[19].timestamp).toBe(9500); // Last frame at 9.5s
    });

    it("should space frames evenly at 500ms intervals", () => {
      const pattern = createFlashPattern();
      const sequence = generateFlashSequence(pattern);

      for (let i = 0; i < sequence.length; i++) {
        expect(sequence[i].timestamp).toBe(i * 500);
      }
    });

    it("should assign correct flash states to timestamps", () => {
      const pattern = createFlashPattern();
      const sequence = generateFlashSequence(pattern);

      // First two frames should be black (0)
      expect(sequence[0].state).toBe(0);
      expect(sequence[1].state).toBe(0);

      // Next two frames should be white (1)
      expect(sequence[2].state).toBe(1);
      expect(sequence[3].state).toBe(1);
    });
  });

  describe("getFlashStateAtTime", () => {
    it("should return correct state at time 0ms (first black)", () => {
      const pattern = createFlashPattern();
      const state = getFlashStateAtTime(pattern, 0);

      expect(state).toBe(0);
    });

    it("should return correct state at time 500ms (second black)", () => {
      const pattern = createFlashPattern();
      const state = getFlashStateAtTime(pattern, 500);

      expect(state).toBe(0);
    });

    it("should return correct state at time 1000ms (first white)", () => {
      const pattern = createFlashPattern();
      const state = getFlashStateAtTime(pattern, 1000);

      expect(state).toBe(1);
    });

    it("should return correct state at time 9500ms (last white)", () => {
      const pattern = createFlashPattern();
      const state = getFlashStateAtTime(pattern, 9500);

      expect(state).toBe(1);
    });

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
  });

  describe("validateFlashPattern", () => {
    it("should validate a correct flash pattern", () => {
      const pattern = createFlashPattern();
      const result = validateFlashPattern(pattern);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject pattern with wrong number of states", () => {
      const invalidPattern = {
        states: [0, 1, 0] as FlashState[],
        totalDuration: 10000,
        frameCount: 3,
      };
      const result = validateFlashPattern(invalidPattern);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Pattern must have exactly 20 states");
    });

    it("should reject pattern with incorrect black/white balance", () => {
      const invalidPattern = {
        states: Array(20).fill(0) as FlashState[],
        totalDuration: 10000,
        frameCount: 20,
      };
      const result = validateFlashPattern(invalidPattern);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Pattern must have exactly 10 black and 10 white states");
    });

    it("should reject pattern with invalid duration", () => {
      const pattern = createFlashPattern();
      const invalidPattern = { ...pattern, totalDuration: 5000 };
      const result = validateFlashPattern(invalidPattern);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Total duration must be 10000ms (10 seconds)");
    });

    it("should reject pattern with mismatched frame count", () => {
      const pattern = createFlashPattern();
      const invalidPattern = { ...pattern, frameCount: 10 };
      const result = validateFlashPattern(invalidPattern);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Frame count must match states length");
    });
  });
});
