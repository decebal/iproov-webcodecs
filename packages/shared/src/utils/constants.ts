/**
 * Shared constants across the iProov application
 */

import type { FlashState } from "../types/iproov";

export const FLASH_SEQUENCE: FlashState[] = [
  0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1,
];

export const TOTAL_DURATION_MS = 10000; // 10 seconds
export const FRAME_COUNT = 20;
export const FRAME_INTERVAL_MS = TOTAL_DURATION_MS / FRAME_COUNT; // 500ms per frame

export const DEFAULT_VIDEO_CONFIG = {
  codec: "vp8" as const,
  bitrate: 2_000_000, // 2 Mbps
  framerate: 30,
};

export const DEFAULT_CAMERA_CONFIG = {
  facingMode: "user" as const,
  idealWidth: 1920,
  idealHeight: 1080,
};
