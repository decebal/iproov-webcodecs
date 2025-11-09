import { describe, expect, it, mock, beforeEach } from "bun:test";
import {
  getCameraConstraints,
  selectBestCamera,
  checkWebCodecsSupport,
  requestCameraAccess,
} from "./camera";

// Helper to mock navigator.mediaDevices
function mockMediaDevices(devices: Partial<MediaDevices>) {
  Object.defineProperty(global.navigator, "mediaDevices", {
    writable: true,
    configurable: true,
    value: devices,
  });
}

describe("Camera Utilities", () => {
  describe("getCameraConstraints", () => {
    it("should return constraints for front-facing camera with ideal resolution", () => {
      const constraints = getCameraConstraints();

      expect(constraints.video).toBeDefined();
      expect(constraints.audio).toBe(false);

      const videoConstraints = constraints.video as MediaTrackConstraints;
      expect(videoConstraints.facingMode).toBe("user");
      expect(videoConstraints.width).toEqual({ ideal: 1920 });
      expect(videoConstraints.height).toEqual({ ideal: 1080 });
    });

    it("should allow custom resolution preferences", () => {
      const constraints = getCameraConstraints(1280, 720);

      const videoConstraints = constraints.video as MediaTrackConstraints;
      expect(videoConstraints.width).toEqual({ ideal: 1280 });
      expect(videoConstraints.height).toEqual({ ideal: 720 });
    });
  });

  describe("selectBestCamera", () => {
    beforeEach(() => {
      // Reset mocks before each test
      mock.restore();
    });

    it("should select front-facing camera with highest resolution", async () => {
      const mockDevices: MediaDeviceInfo[] = [
        {
          deviceId: "camera1",
          kind: "videoinput",
          label: "Front Camera (1280x720)",
          groupId: "group1",
          toJSON: () => ({}),
        },
        {
          deviceId: "camera2",
          kind: "videoinput",
          label: "Front Camera (1920x1080)",
          groupId: "group1",
          toJSON: () => ({}),
        },
        {
          deviceId: "camera3",
          kind: "videoinput",
          label: "Back Camera",
          groupId: "group1",
          toJSON: () => ({}),
        },
      ];

      // Mock enumerateDevices
      mockMediaDevices({
        enumerateDevices: mock(() => Promise.resolve(mockDevices)),
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type
      } as any);

      const result = await selectBestCamera();

      expect(result).toBeDefined();
      expect(result?.kind).toBe("videoinput");
    });

    it("should return null if no cameras available", async () => {
      const mockDevices: MediaDeviceInfo[] = [
        {
          deviceId: "mic1",
          kind: "audioinput",
          label: "Microphone",
          groupId: "group1",
          toJSON: () => ({}),
        },
      ];

      mockMediaDevices({
        enumerateDevices: mock(() => Promise.resolve(mockDevices)),
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type
      } as any);

      const result = await selectBestCamera();

      expect(result).toBe(null);
    });

    it("should handle errors gracefully", async () => {
      mockMediaDevices({
        enumerateDevices: mock(() => Promise.reject(new Error("Permission denied"))),
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type
      } as any);

      const result = await selectBestCamera();

      expect(result).toBe(null);
    });
  });

  describe("checkWebCodecsSupport", () => {
    it("should detect WebCodecs support when available", () => {
      // biome-ignore lint/suspicious/noExplicitAny: Test setup requires any type for global mocking
      global.VideoEncoder = class {} as any;
      // biome-ignore lint/suspicious/noExplicitAny: Test setup requires any type for global mocking
      global.VideoDecoder = class {} as any;
      // biome-ignore lint/suspicious/noExplicitAny: Test setup requires any type for global mocking
      global.VideoFrame = class {} as any;

      const support = checkWebCodecsSupport();

      expect(support.hasVideoEncoder).toBe(true);
      expect(support.hasVideoDecoder).toBe(true);
      expect(support.hasVideoFrame).toBe(true);
      expect(support.isSupported).toBe(true);
    });

    it("should detect when VideoEncoder is missing", () => {
      const originalEncoder = global.VideoEncoder;
      // @ts-ignore
      global.VideoEncoder = undefined;

      const support = checkWebCodecsSupport();

      expect(support.hasVideoEncoder).toBe(false);
      expect(support.isSupported).toBe(false);

      global.VideoEncoder = originalEncoder;
    });

    it("should report full support status", () => {
      // biome-ignore lint/suspicious/noExplicitAny: Test setup requires any type for global mocking
      global.VideoEncoder = class {} as any;
      // biome-ignore lint/suspicious/noExplicitAny: Test setup requires any type for global mocking
      global.VideoDecoder = class {} as any;
      // biome-ignore lint/suspicious/noExplicitAny: Test setup requires any type for global mocking
      global.VideoFrame = class {} as any;

      const support = checkWebCodecsSupport();

      expect(support).toEqual({
        hasVideoEncoder: true,
        hasVideoDecoder: true,
        hasVideoFrame: true,
        isSupported: true,
      });
    });
  });

  describe("requestCameraAccess", () => {
    it("should request camera with correct constraints", async () => {
      const mockStream = {
        getTracks: () => [{ stop: mock(() => {}) }],
        getVideoTracks: () => [{ getSettings: () => ({ width: 1920, height: 1080 }) }],
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for MediaStream
      } as any;

      const getUserMediaMock = mock(() => Promise.resolve(mockStream));
      mockMediaDevices({
        getUserMedia: getUserMediaMock,
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type
      } as any);

      const stream = await requestCameraAccess();

      expect(stream).toBeDefined();
      expect(getUserMediaMock).toHaveBeenCalledWith({
        video: {
          facingMode: "user",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
    });

    it("should throw error when camera access denied", async () => {
      mockMediaDevices({
        getUserMedia: mock(() => Promise.reject(new Error("Permission denied"))),
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type
      } as any);

      await expect(requestCameraAccess()).rejects.toThrow("Permission denied");
    });

    it("should handle NotAllowedError specifically", async () => {
      const error = new Error("User denied permission");
      error.name = "NotAllowedError";

      mockMediaDevices({
        getUserMedia: mock(() => Promise.reject(error)),
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type
      } as any);

      await expect(requestCameraAccess()).rejects.toThrow("User denied camera permission");
    });
  });
});
