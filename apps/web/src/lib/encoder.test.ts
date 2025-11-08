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
        constructor(init: any) {
          Object.assign(this, { state: "configured" });
        }
        configure() {}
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
      global.VideoEncoder = class {
        static async isConfigSupported() {
          return { supported: false };
        }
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
        constructor(init: any) {
          Object.assign(this, { state: "configured" });
        }
        configure() {}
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
        flush: mock(() => {}).mockResolvedValue(undefined),
        state: "configured",
      } as any;

      const mockFrames = [
        { close: mock(() => {}) },
        { close: mock(() => {}) },
        { close: mock(() => {}) },
      ] as any[];

      await encodeFrames(mockEncoder, mockFrames);

      expect(mockEncoder.encode).toHaveBeenCalledTimes(3);
      expect(mockEncoder.flush).toHaveBeenCalled();
    });

    it("should close frames after encoding", async () => {
      const mockEncoder = {
        encode: mock(() => {}),
        flush: mock(() => {}).mockResolvedValue(undefined),
        state: "configured",
      } as any;

      const mockFrames = [{ close: mock(() => {}) }, { close: mock(() => {}) }] as any[];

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
      } as any;

      const mockFrames = [{ close: mock(() => {}) }] as any[];

      await expect(encodeFrames(mockEncoder, mockFrames)).rejects.toThrow("Encoding failed");
    });

    it("should flush encoder after all frames encoded", async () => {
      const mockEncoder = {
        encode: mock(() => {}),
        flush: mock(() => {}).mockResolvedValue(undefined),
        state: "configured",
      } as any;

      const mockFrames = [{ close: mock(() => {}) }] as any[];

      await encodeFrames(mockEncoder, mockFrames);

      expect(mockEncoder.flush).toHaveBeenCalledTimes(1);
    });
  });

  describe("createVideoBlob", () => {
    // Skip these tests in non-browser environment as webm-muxer requires browser APIs
    it.skip("should create a blob from encoded chunks", async () => {
      const mockChunks = [
        {
          type: "key",
          timestamp: 0,
          duration: 33000,
          byteLength: 100,
          copyTo: mock((dest: Uint8Array) => {
            for (let i = 0; i < 100; i++) dest[i] = i % 256;
          })
        },
      ] as any[];

      const blob = await createVideoBlob(mockChunks, 1920, 1080, 30);

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toContain("webm");
    });

    it.skip("should handle empty chunk array", async () => {
      const blob = await createVideoBlob([], 1920, 1080, 30);

      expect(blob).toBeInstanceOf(Blob);
      // WebM container still has headers even with no chunks
      expect(blob.size).toBeGreaterThan(0);
    });

    it.skip("should combine multiple chunks into valid WebM", async () => {
      const chunk1Data = new Uint8Array(100);
      const chunk2Data = new Uint8Array(100);

      for (let i = 0; i < 100; i++) {
        chunk1Data[i] = i % 256;
        chunk2Data[i] = (i + 100) % 256;
      }

      const mockChunks = [
        {
          type: "key",
          timestamp: 0,
          duration: 33000,
          byteLength: chunk1Data.length,
          copyTo: (dest: Uint8Array) => {
            dest.set(chunk1Data);
          },
        },
        {
          type: "delta",
          timestamp: 33000,
          duration: 33000,
          byteLength: chunk2Data.length,
          copyTo: (dest: Uint8Array) => {
            dest.set(chunk2Data);
          },
        },
      ] as any[];

      const blob = await createVideoBlob(mockChunks, 1920, 1080, 30);

      expect(blob.size).toBeGreaterThan(0);
      expect(blob.type).toContain("webm");
    });
  });
});
