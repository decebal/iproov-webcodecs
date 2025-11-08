/**
 * Camera Utilities Performance Benchmarks
 *
 * Benchmarks for camera constraint generation and device selection.
 */

import { bench, run } from "mitata";

console.log("📷 Camera Utilities Benchmarks\n");

// Camera constraint generation
function getCameraConstraints(idealWidth = 1920, idealHeight = 1080): MediaStreamConstraints {
  return {
    video: {
      facingMode: "user",
      width: { ideal: idealWidth },
      height: { ideal: idealHeight },
    },
    audio: false,
  };
}

// Device filtering
interface MockMediaDeviceInfo {
  deviceId: string;
  kind: string;
  label: string;
  groupId: string;
}

function selectBestCamera(devices: MockMediaDeviceInfo[]): MockMediaDeviceInfo | null {
  const cameras = devices.filter((d) => d.kind === "videoinput");

  if (cameras.length === 0) return null;

  // Prefer front-facing cameras (contain "front" or "user" in label)
  const frontCamera = cameras.find(
    (d) => d.label.toLowerCase().includes("front") || d.label.toLowerCase().includes("user")
  );

  return frontCamera || cameras[0];
}

// Benchmark Suite
bench("getCameraConstraints() - 1080p", () => {
  getCameraConstraints(1920, 1080);
});

bench("getCameraConstraints() - 720p", () => {
  getCameraConstraints(1280, 720);
});

bench("getCameraConstraints() - 4K", () => {
  getCameraConstraints(3840, 2160);
});

bench("selectBestCamera() - 1 device", () => {
  const devices: MockMediaDeviceInfo[] = [
    {
      deviceId: "camera1",
      kind: "videoinput",
      label: "FaceTime HD Camera",
      groupId: "group1",
    },
  ];
  selectBestCamera(devices);
});

bench("selectBestCamera() - 3 devices", () => {
  const devices: MockMediaDeviceInfo[] = [
    {
      deviceId: "camera1",
      kind: "videoinput",
      label: "External Camera",
      groupId: "group1",
    },
    {
      deviceId: "camera2",
      kind: "videoinput",
      label: "FaceTime HD Camera (Front)",
      groupId: "group2",
    },
    {
      deviceId: "camera3",
      kind: "videoinput",
      label: "OBS Virtual Camera",
      groupId: "group3",
    },
  ];
  selectBestCamera(devices);
});

bench("selectBestCamera() - 10 devices", () => {
  const devices: MockMediaDeviceInfo[] = Array.from({ length: 10 }, (_, i) => ({
    deviceId: `camera${i}`,
    kind: "videoinput",
    label: i === 5 ? "Front Camera" : `Camera ${i}`,
    groupId: `group${i}`,
  }));
  selectBestCamera(devices);
});

await run();
