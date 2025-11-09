import { describe, expect, it, mock } from "bun:test";
import { createVideoEncoder, encodeFrames, createVideoBlob } from "./encoder";

describe("Video Encoder", () => {
  describe("createVideoEncoder", () => {
    it("should create encoder with correct configuration", async () => {
      const config = {
        codec: "vp8",
        width: 1920,
        height: 1080,
        bitrate: 2_000_000,
        framerate: 30,
      };

      const onChunk = mock(() => {});
      const onError = mock(() => {});

      // Mock VideoEncoder
      const originalVideoEncoder = global.VideoEncoder;
      global.VideoEncoder = class {
        static async isConfigSupported() {
          return { supported: true };
        }
        // biome-ignore lint/suspicious/noExplicitAny: Test mock constructor requires any type
        constructor(_init: any) {
          Object.assign(this, { state: "configured" });
        }
        configure() {}
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type
      } as any;

      const encoder = await createVideoEncoder(config, onChunk, onError);

      expect(encoder).toBeDefined();
      expect(encoder.state).toBe("configured");

      global.VideoEncoder = originalVideoEncoder;
    });

    it("should call error callback on invalid configuration", async () => {
      const invalidConfig = {
        codec: "invalid-codec",
        width: -1,
        height: -1,
        bitrate: 0,
        framerate: 0,
      };

      const onChunk = mock(() => {});
      const onError = mock(() => {});

      // Mock VideoEncoder to test unsupported config
      const originalVideoEncoder = global.VideoEncoder;
      // biome-ignore lint/complexity/noStaticOnlyClass: Test mock class requires static method
      global.VideoEncoder = class {
        static async isConfigSupported() {
          return { supported: false };
        }
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type
      } as any;

      await expect(createVideoEncoder(invalidConfig, onChunk, onError)).rejects.toThrow(
        "Encoder configuration not supported"
      );

      global.VideoEncoder = originalVideoEncoder;
    });

    it("should validate codec support before creating encoder", async () => {
      const config = {
        codec: "vp8",
        width: 1920,
        height: 1080,
        bitrate: 2_000_000,
        framerate: 30,
      };

      let isConfigSupportedCalled = false;

      // Mock VideoEncoder
      const originalVideoEncoder = global.VideoEncoder;
      global.VideoEncoder = class {
        static async isConfigSupported() {
          isConfigSupportedCalled = true;
          return { supported: true };
        }
        // biome-ignore lint/suspicious/noExplicitAny: Test mock constructor requires any type
        constructor(_init: any) {
          Object.assign(this, { state: "configured" });
        }
        configure() {}
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type
      } as any;

      const onChunk = mock(() => {});
      const onError = mock(() => {});

      await createVideoEncoder(config, onChunk, onError);

      expect(isConfigSupportedCalled).toBe(true);

      global.VideoEncoder = originalVideoEncoder;
    });
  });

  describe("encodeFrames", () => {
    it("should encode all frames in sequence", async () => {
      const mockEncoder = {
        encode: mock(() => {}),
        flush: mock(() => Promise.resolve()),
        state: "configured",
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for VideoEncoder
      } as any;

      const mockFrames = [
        { close: mock(() => {}) },
        { close: mock(() => {}) },
        { close: mock(() => {}) },
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for VideoFrame array
      ] as any[];

      await encodeFrames(mockEncoder, mockFrames);

      expect(mockEncoder.encode).toHaveBeenCalledTimes(3);
      expect(mockEncoder.flush).toHaveBeenCalled();
    });

    it("should close frames after encoding", async () => {
      const mockEncoder = {
        encode: mock(() => {}),
        flush: mock(() => Promise.resolve()),
        state: "configured",
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for VideoEncoder
      } as any;

      const mockFrames = [{ close: mock(() => {}) }, { close: mock(() => {}) }
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for VideoFrame array
      ] as any[];

      await encodeFrames(mockEncoder, mockFrames);

      expect(mockFrames[0].close).toHaveBeenCalled();
      expect(mockFrames[1].close).toHaveBeenCalled();
    });

    it("should handle encoding errors", async () => {
      const mockEncoder = {
        encode: mock(() => {}).mockImplementation(() => {
          throw new Error("Encoding failed");
        }),
        flush: mock(() => {}),
        state: "configured",
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for VideoEncoder
      } as any;

      const mockFrames = [{ close: mock(() => {}) }
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for VideoFrame array
      ] as any[];

      await expect(encodeFrames(mockEncoder, mockFrames)).rejects.toThrow("Encoding failed");
    });

    it("should flush encoder after all frames encoded", async () => {
      const mockEncoder = {
        encode: mock(() => {}),
        flush: mock(() => Promise.resolve()),
        state: "configured",
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for VideoEncoder
      } as any;

      const mockFrames = [{ close: mock(() => {}) }
      // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for VideoFrame array
      ] as any[];

      await encodeFrames(mockEncoder, mockFrames);

      expect(mockEncoder.flush).toHaveBeenCalledTimes(1);
    });
  });

  describe("createVideoBlob", () => {
    it("should create a blob from encoded chunks", async () => {
      // Mock EncodedVideoChunk constructor if not available (Node/Bun environment)
      // biome-ignore lint/suspicious/noExplicitAny: Test setup requires any type for global mocking
      const originalEncodedVideoChunk = (global as any).EncodedVideoChunk;
      if (typeof EncodedVideoChunk === "undefined") {
        // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for browser API
        (global as any).EncodedVideoChunk = class EncodedVideoChunk {
          type: string;
          timestamp: number;
          duration: number;
          byteLength: number;
          copyTo: (dest: Uint8Array) => void;

          // biome-ignore lint/suspicious/noExplicitAny: Test mock constructor requires any type
          constructor(init: any) {
            this.type = init.type;
            this.timestamp = init.timestamp;
            this.duration = init.duration;
            this.byteLength = init.byteLength;
            this.copyTo = init.copyTo;
          }
        };
      }

      const mockChunks = [
        // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for EncodedVideoChunk array
        new (global as any).EncodedVideoChunk({
          type: "key",
          timestamp: 0,
          duration: 33000,
          byteLength: 100,
          copyTo: (dest: Uint8Array) => {
            for (let i = 0; i < 100; i++) dest[i] = i % 256;
          },
        }),
      ];

      const blob = await createVideoBlob(mockChunks, 1920, 1080, 30);

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toContain("webm");

      // Restore original if it existed
      if (originalEncodedVideoChunk) {
        // biome-ignore lint/suspicious/noExplicitAny: Test cleanup requires any type for global mocking
        (global as any).EncodedVideoChunk = originalEncodedVideoChunk;
      } else {
        // biome-ignore lint/suspicious/noExplicitAny: Test cleanup requires any type for global mocking
        (global as any).EncodedVideoChunk = undefined;
      }
    });

    it("should handle empty chunk array", async () => {
      // Mock EncodedVideoChunk constructor if not available
      // biome-ignore lint/suspicious/noExplicitAny: Test setup requires any type for global mocking
      const originalEncodedVideoChunk = (global as any).EncodedVideoChunk;
      if (typeof EncodedVideoChunk === "undefined") {
        // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for browser API
        (global as any).EncodedVideoChunk = class EncodedVideoChunk {};
      }

      const blob = await createVideoBlob([], 1920, 1080, 30);

      expect(blob).toBeInstanceOf(Blob);
      // WebM container still has headers even with no chunks
      expect(blob.size).toBeGreaterThan(0);

      // Restore original
      if (originalEncodedVideoChunk) {
        // biome-ignore lint/suspicious/noExplicitAny: Test cleanup requires any type for global mocking
        (global as any).EncodedVideoChunk = originalEncodedVideoChunk;
      } else {
        // biome-ignore lint/suspicious/noExplicitAny: Test cleanup requires any type for global mocking
        (global as any).EncodedVideoChunk = undefined;
      }
    });

    it("should combine multiple chunks into valid WebM", async () => {
      // Mock EncodedVideoChunk constructor if not available
      // biome-ignore lint/suspicious/noExplicitAny: Test setup requires any type for global mocking
      const originalEncodedVideoChunk = (global as any).EncodedVideoChunk;
      if (typeof EncodedVideoChunk === "undefined") {
        // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for browser API
        (global as any).EncodedVideoChunk = class EncodedVideoChunk {
          type: string;
          timestamp: number;
          duration: number;
          byteLength: number;
          copyTo: (dest: Uint8Array) => void;

          // biome-ignore lint/suspicious/noExplicitAny: Test mock constructor requires any type
          constructor(init: any) {
            this.type = init.type;
            this.timestamp = init.timestamp;
            this.duration = init.duration;
            this.byteLength = init.byteLength;
            this.copyTo = init.copyTo;
          }
        };
      }

      const chunk1Data = new Uint8Array(100);
      const chunk2Data = new Uint8Array(100);

      for (let i = 0; i < 100; i++) {
        chunk1Data[i] = i % 256;
        chunk2Data[i] = (i + 100) % 256;
      }

      const mockChunks = [
        // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for EncodedVideoChunk array
        new (global as any).EncodedVideoChunk({
          type: "key",
          timestamp: 0,
          duration: 33000,
          byteLength: chunk1Data.length,
          copyTo: (dest: Uint8Array) => {
            dest.set(chunk1Data);
          },
        }),
        // biome-ignore lint/suspicious/noExplicitAny: Test mocking requires any type for EncodedVideoChunk array
        new (global as any).EncodedVideoChunk({
          type: "delta",
          timestamp: 33000,
          duration: 33000,
          byteLength: chunk2Data.length,
          copyTo: (dest: Uint8Array) => {
            dest.set(chunk2Data);
          },
        }),
      ];

      const blob = await createVideoBlob(mockChunks, 1920, 1080, 30);

      expect(blob.size).toBeGreaterThan(0);
      expect(blob.type).toContain("webm");

      // Restore original
      if (originalEncodedVideoChunk) {
        // biome-ignore lint/suspicious/noExplicitAny: Test cleanup requires any type for global mocking
        (global as any).EncodedVideoChunk = originalEncodedVideoChunk;
      } else {
        // biome-ignore lint/suspicious/noExplicitAny: Test cleanup requires any type for global mocking
        (global as any).EncodedVideoChunk = undefined;
      }
    });
  });
});
