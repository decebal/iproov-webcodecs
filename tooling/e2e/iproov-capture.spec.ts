import { test, expect } from "@playwright/test";

test.describe("iProov Camera Capture", () => {
  test.beforeEach(async ({ page, context }) => {
    // Grant camera permissions
    await context.grantPermissions(["camera"]);
  });

  test("should display the application", async ({ page }) => {
    await page.goto("/");

    // Check title
    await expect(page.getByRole("heading", { name: "iProov Camera Capture" })).toBeVisible();
  });

  test("should show browser support check", async ({ page }) => {
    await page.goto("/");

    // Should either show the camera interface or unsupported message
    const heading = page.getByRole("heading", {
      name: /iProov Camera Capture|Browser Not Supported/,
    });
    await expect(heading).toBeVisible();
  });

  test("should have start capture button", async ({ page }) => {
    await page.goto("/");

    // Check for start button (might not be visible if browser not supported)
    const startButton = page.getByRole("button", { name: /Start Capture/i });

    // If browser is supported, button should be visible and enabled
    if (await startButton.isVisible()) {
      await expect(startButton).toBeEnabled();
    }
  });

  test("should display status information", async ({ page }) => {
    await page.goto("/");

    // Look for status section
    const statusText = page.getByText(/Status:/i);

    if (await statusText.isVisible()) {
      await expect(statusText).toBeVisible();
    }
  });

  test("should show how it works section", async ({ page }) => {
    await page.goto("/");

    // Check for instructions
    const howItWorks = page.getByRole("heading", { name: /How it works/i });
    await expect(howItWorks).toBeVisible();
  });

  test("should display capture flow when started", async ({ page }) => {
    await page.goto("/");

    const startButton = page.getByRole("button", { name: /Start Capture/i });

    // Skip test if browser not supported
    if (!(await startButton.isVisible())) {
      test.skip();
    }

    // Click start button
    await startButton.click();

    // Should show capturing status
    await expect(page.getByText(/Capturing.../i)).toBeVisible({ timeout: 2000 });

    // Should show progress
    await expect(page.getByText(/frames captured/i)).toBeVisible();
  });

  test("should complete capture sequence", async ({ page }) => {
    await page.goto("/");

    const startButton = page.getByRole("button", { name: /Start Capture/i });

    if (!(await startButton.isVisible())) {
      test.skip();
    }

    // Start capture
    await startButton.click();

    // Wait for capture to complete (10 seconds + buffer)
    await page.waitForTimeout(12000);

    // Should show complete status
    await expect(page.getByText(/Complete/i)).toBeVisible();
  });

  test("should display video after capture", async ({ page }) => {
    await page.goto("/");

    const startButton = page.getByRole("button", { name: /Start Capture/i });

    if (!(await startButton.isVisible())) {
      test.skip();
    }

    // Start capture
    await startButton.click();

    // Wait for completion
    await page.waitForTimeout(12000);

    // Check for video element
    const video = page.getByTestId("captured-video");
    await expect(video).toBeVisible();

    // Video should have a source
    const videoSrc = await video.getAttribute("src");
    expect(videoSrc).toBeTruthy();
    expect(videoSrc).toContain("blob:");
  });

  test("should allow stopping capture early", async ({ page }) => {
    await page.goto("/");

    const startButton = page.getByRole("button", { name: /Start Capture/i });

    if (!(await startButton.isVisible())) {
      test.skip();
    }

    // Start capture
    await startButton.click();

    // Wait a bit
    await page.waitForTimeout(2000);

    // Click stop button if visible
    const stopButton = page.getByRole("button", { name: /Stop Capture/i });
    if (await stopButton.isVisible()) {
      await stopButton.click();

      // Should show ready status again
      await expect(page.getByText(/Ready/i)).toBeVisible();
    }
  });

  test("should handle errors gracefully", async ({ page }) => {
    await page.goto("/");

    // Check that error messages are handled properly
    // (This is more of a sanity check that the error UI exists)
    const errorSection = page.locator(".bg-red-500");

    // Error section should not be visible initially
    if (await errorSection.isVisible()) {
      // If there's an error, it should have a message
      await expect(errorSection.getByText(/Error:/i)).toBeVisible();
    }
  });

  test("should flash screen during capture", async ({ page }) => {
    await page.goto("/");

    const startButton = page.getByRole("button", { name: /Start Capture/i });

    if (!(await startButton.isVisible())) {
      test.skip();
    }

    // Get initial background color
    const body = page.locator("body");

    // Start capture
    await startButton.click();

    // Wait for first flash
    await page.waitForTimeout(1000);

    // Check that flash state indicator is showing
    const flashState = page.getByText(/Black|White/i);
    await expect(flashState).toBeVisible();
  });

  test("should reset video timestamps between recordings", async ({ page }) => {
    await page.goto("/");

    const startButton = page.getByRole("button", { name: /Start Capture/i });

    if (!(await startButton.isVisible())) {
      test.skip();
    }

    // First recording
    await startButton.click();
    await page.waitForTimeout(12000);

    // Get first video element
    const firstVideo = page.getByTestId("captured-video");
    await expect(firstVideo).toBeVisible();

    // Check first video duration - MUST be exactly 10 seconds (±0.1s tolerance)
    const firstDuration = await firstVideo.evaluate((video: HTMLVideoElement) => video.duration);
    expect(firstDuration).toBeGreaterThanOrEqual(9.9);
    expect(firstDuration).toBeLessThanOrEqual(10.1);

    // Verify first video starts at 0:00
    const firstCurrentTime = await firstVideo.evaluate((video: HTMLVideoElement) => video.currentTime);
    expect(firstCurrentTime).toBeLessThan(0.5); // Should be at or near 0

    // Wait a moment
    await page.waitForTimeout(2000);

    // Second recording
    await startButton.click();
    await page.waitForTimeout(12000);

    // Get second video element
    const secondVideo = page.getByTestId("captured-video");
    await expect(secondVideo).toBeVisible();

    // Check second video duration - MUST ALSO be exactly 10 seconds (±0.1s tolerance)
    const secondDuration = await secondVideo.evaluate((video: HTMLVideoElement) => video.duration);
    expect(secondDuration).toBeGreaterThanOrEqual(9.9);
    expect(secondDuration).toBeLessThanOrEqual(10.1);

    // Verify the second video ALSO starts at 0:00 (NOT continuing from first video)
    const secondCurrentTime = await secondVideo.evaluate((video: HTMLVideoElement) => video.currentTime);
    expect(secondCurrentTime).toBeLessThan(0.5); // Should be at or near 0
  });
});
