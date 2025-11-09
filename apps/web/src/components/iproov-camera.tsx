"use client";

import { useEffect, useState } from "react";
import { useIProovCapture } from "@/hooks/use-iproov-capture";
import { checkWebCodecsSupport } from "@/lib/camera";
import {
  Spinner,
  Particles,
  Card,
  CardContent,
  Badge,
  BlurFade,
  AuroraText,
  Confetti,
} from "@iproov/ui";

export function IProovCamera() {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const { state, videoUrl, startCapture, stopCapture, currentFlashState } = useIProovCapture();

  useEffect(() => {
    const support = checkWebCodecsSupport();
    setIsSupported(support.isSupported);
  }, []);

  const backgroundColor =
    currentFlashState === null ? "bg-gray-900" : currentFlashState === 0 ? "bg-black" : "bg-white";

  if (!isSupported) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-8">
        <Card className="max-w-2xl bg-gray-800 border-gray-700">
          <CardContent className="pt-6">
            <h1 className="text-4xl font-bold mb-4 text-center">Browser Not Supported</h1>
            <p className="text-xl mb-4 text-center">
              This feature requires WebCodecs API support, which is currently only available in
              Google Chrome.
            </p>
            <p className="text-gray-400 text-center">
              Please use the latest version of Google Chrome (desktop or Android) to access this
              feature.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-100 relative ${backgroundColor}`}>
      {videoUrl && (
        <Confetti
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none z-50"
        />
      )}
      <Particles
        className="absolute inset-0"
        quantity={50}
        color={currentFlashState === 1 ? "#000000" : "#ffffff"}
      />

      <main className="container mx-auto px-4 py-8 relative z-10">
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
            <div role="alert" className="bg-red-500 text-white p-4 rounded-lg mb-6">
              <p className="font-bold">Error:</p>
              <p>{state.error.message}</p>
            </div>
          )}

          <BlurFade delay={0.4}>
            <Card className="mb-6 bg-gray-800/90 backdrop-blur-sm border-gray-700">
              <CardContent className="p-6">
                <div className="mb-6">
                  <output
                    className="flex justify-between items-center mb-4"
                    aria-live="polite"
                  >
                    <span className="text-white font-semibold text-lg">Status:</span>
                    {videoUrl ? (
                      <Badge
                        variant="success"
                        className="text-base px-4 py-2"
                        data-testid="status-badge"
                      >
                        ✓ Complete
                      </Badge>
                    ) : (
                      <Badge
                        variant={state.isCapturing ? "default" : "secondary"}
                        className="text-base px-4 py-2"
                        data-testid="status-badge"
                      >
                        {state.isCapturing ? "● Capturing..." : "Ready"}
                      </Badge>
                    )}
                  </output>

                  {state.isCapturing && (
                    <>
                      <div className="flex justify-between items-center mb-3 text-white">
                        <span className="font-medium">Current Frame:</span>
                        <span className="text-gray-300">{state.currentFrame + 1} / 20</span>
                      </div>

                      <div className="flex justify-between items-center mb-3 text-white">
                        <span className="font-medium">Flash State:</span>
                        <Badge
                          variant={currentFlashState === 0 ? "default" : "secondary"}
                          className="text-sm"
                          data-testid="flash-state-badge"
                        >
                          {currentFlashState === 0 ? "Black" : "White"}
                        </Badge>
                      </div>

                      <div className="mt-4">
                        <div
                          className="w-full bg-gray-700 rounded-full h-3"
                          role="progressbar"
                          aria-valuenow={((state.currentFrame + 1) / 20) * 100}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label="Capture progress"
                          tabIndex={0}
                        >
                          <div
                            className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-300"
                            style={{ width: `${((state.currentFrame + 1) / 20) * 100}%` }}
                          />
                        </div>
                        <p className="text-gray-400 text-sm mt-2 text-center">
                          {state.capturedFrames} frames captured
                        </p>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex gap-4">
                  {!state.isCapturing ? (
                    <button
                      type="button"
                      onClick={startCapture}
                      disabled={state.isCapturing}
                      aria-label="Start camera capture sequence"
                      className="flex-1 h-11 px-8 rounded-xl text-sm font-medium bg-green-600 hover:bg-green-700 text-white transition-colors disabled:opacity-50 disabled:pointer-events-none"
                    >
                      Start Capture
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled
                        aria-label="Capture in progress"
                        aria-disabled="true"
                        className="flex-1 h-11 px-8 rounded-xl text-sm font-medium bg-green-600/50 text-white cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        <Spinner size="sm" aria-hidden="true" />
                        <span>Capturing...</span>
                      </button>
                      <button
                        type="button"
                        onClick={stopCapture}
                        aria-label="Stop camera capture"
                        className="flex-1 h-11 px-8 rounded-xl text-sm font-medium bg-red-600 hover:bg-red-700 text-white transition-colors"
                      >
                        Stop Capture
                      </button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </BlurFade>

          {videoUrl && (
            <BlurFade delay={0.6}>
              <Card className="mb-6 bg-gray-800/90 backdrop-blur-sm border-gray-700">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold text-white mb-4">
                    <AuroraText>Captured Video</AuroraText>
                  </h2>
                  <video
                    src={videoUrl}
                    controls
                    loop
                    muted
                    className="w-full rounded-lg"
                    data-testid="captured-video"
                  />
                  <p className="text-gray-400 text-sm mt-4">
                    This video was captured using WebCodecs API with alternating black/white
                    illumination over 10 seconds (20 frames total).
                  </p>
                </CardContent>
              </Card>
            </BlurFade>
          )}

          <BlurFade delay={0.8}>
            <Card className="mt-6 bg-gray-800/90 backdrop-blur-sm border-gray-700">
              <CardContent className="p-6">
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
              </CardContent>
            </Card>
          </BlurFade>
        </div>
      </main>
    </div>
  );
}
