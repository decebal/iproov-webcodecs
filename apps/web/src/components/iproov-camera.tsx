"use client";

import { useEffect, useState } from "react";
import { useIProovCapture } from "@/hooks/use-iproov-capture";
import { checkWebCodecsSupport } from "@/lib/camera";
import {
  Button,
  Spinner,
  Particles,
  BorderBeam,
  MagicCard,
  BlurFade,
  AuroraText,
  RainbowButton,
} from "@iproov/ui";

export function IProovCamera() {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const { state, videoUrl, startCapture, stopCapture, currentFlashState } = useIProovCapture();

  useEffect(() => {
    // Check WebCodecs support on mount
    const support = checkWebCodecsSupport();
    setIsSupported(support.isSupported);
  }, []);

  // Background color based on flash state
  const backgroundColor =
    currentFlashState === null ? "bg-gray-900" : currentFlashState === 0 ? "bg-black" : "bg-white";

  if (!isSupported) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-8">
        <div className="max-w-2xl text-center">
          <h1 className="text-4xl font-bold mb-4">Browser Not Supported</h1>
          <p className="text-xl mb-4">
            This feature requires WebCodecs API support, which is currently only available in
            Google Chrome.
          </p>
          <p className="text-gray-400">
            Please use the latest version of Google Chrome (desktop or Android) to access this
            feature.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-100 relative ${backgroundColor}`}>
      {/* Animated particles background */}
      <Particles
        className="absolute inset-0"
        quantity={50}
        color={currentFlashState === 1 ? "#000000" : "#ffffff"}
      />

      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-4xl mx-auto">
          <BlurFade delay={0.2}>
            <h1
              className={`text-4xl font-bold mb-8 text-center ${
                currentFlashState === 1 ? "text-black" : "text-white"
              }`}
            >
              <AuroraText>iProov Camera Capture</AuroraText>
            </h1>
          </BlurFade>

          {state.error && (
            <div className="bg-red-500 text-white p-4 rounded-lg mb-6">
              <p className="font-bold">Error:</p>
              <p>{state.error.message}</p>
            </div>
          )}

          <BlurFade delay={0.4}>
            <MagicCard className="bg-gray-800 p-6 mb-6 relative">
              <BorderBeam size={250} duration={12} delay={0} />
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-white font-semibold">Status:</span>
                <span
                  className={`px-3 py-1 rounded ${
                    state.isCapturing
                      ? "bg-green-500 text-white"
                      : videoUrl
                        ? "bg-blue-500 text-white"
                        : "bg-gray-600 text-gray-300"
                  }`}
                >
                  {state.isCapturing ? "Capturing..." : videoUrl ? "Complete" : "Ready"}
                </span>
              </div>

              {state.isCapturing && (
                <>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white font-semibold">Current Frame:</span>
                    <span className="text-gray-300">
                      {state.currentFrame + 1} / 20
                    </span>
                  </div>

                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white font-semibold">Flash State:</span>
                    <span
                      className={`px-3 py-1 rounded ${
                        currentFlashState === 0
                          ? "bg-black text-white border border-white"
                          : "bg-white text-black"
                      }`}
                    >
                      {currentFlashState === 0 ? "Black" : "White"}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                      <div
                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                        style={{ width: `${((state.currentFrame + 1) / 20) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-gray-400 text-sm mt-2 text-center">
                      {state.capturedFrames} frames captured
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="flex gap-4">
              <Button
                onClick={startCapture}
                disabled={state.isCapturing}
                size="lg"
                className="flex-1"
              >
                {state.isCapturing ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Capturing...
                  </>
                ) : (
                  "Start Capture"
                )}
              </Button>

              {state.isCapturing && (
                <RainbowButton
                  onClick={stopCapture}
                  className="flex-1"
                >
                  Stop Capture
                </RainbowButton>
              )}
            </div>
            </MagicCard>
          </BlurFade>

          {videoUrl && (
            <BlurFade delay={0.6}>
              <MagicCard className="bg-gray-800 p-6 mb-6 relative">
                <BorderBeam size={250} duration={15} delay={5} />
                <h2 className="text-2xl font-bold text-white mb-4">
                  <AuroraText>Captured Video</AuroraText>
                </h2>
                <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                  <video
                    src={videoUrl}
                    controls
                    autoPlay
                    loop
                    className="w-full h-full"
                    data-testid="captured-video"
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
                <p className="text-gray-400 text-sm mt-4">
                  This video was captured using WebCodecs API with alternating black/white
                  illumination over 10 seconds (20 frames total).
                </p>
              </MagicCard>
            </BlurFade>
          )}

          <BlurFade delay={0.8}>
            <MagicCard className="bg-gray-800 p-6 mt-6 relative">
              <BorderBeam size={250} duration={18} delay={10} />
              <h2 className="text-xl font-bold text-white mb-3">How it works:</h2>
              <ol className="list-decimal list-inside text-gray-300 space-y-2">
                <li>Requests access to your front-facing camera at highest resolution</li>
                <li>
                  Captures 20 frames over 10 seconds with alternating black/white screen flashes
                </li>
                <li>Encodes frames using WebCodecs API (VP8 codec)</li>
                <li>Displays the resulting video for review</li>
                <li>Automatically releases camera and encoder resources when complete</li>
              </ol>
            </MagicCard>
          </BlurFade>
        </div>
      </div>
    </div>
  );
}
