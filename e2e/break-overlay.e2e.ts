/**
 * GT-05: Break Overlay Tests
 *
 * Tests the break overlay appears and functions correctly.
 */

import { test, testIds, byTestId, expect } from './electron-app';

test.describe('GT-05: Break Overlay', () => {
  test('break overlay can be opened', async ({ testApi }) => {
    const overlayPage = await testApi.openBreakOverlay();
    expect(overlayPage).toBeTruthy();

    await expect(overlayPage.locator(byTestId(testIds.breakOverlay))).toBeVisible();
  });

  test('break overlay shows countdown', async ({ testApi }) => {
    const overlayPage = await testApi.openBreakOverlay();

    await expect(overlayPage.locator(byTestId(testIds.breakCountdown))).toBeVisible();
  });

  test('break overlay shows message', async ({ testApi }) => {
    const overlayPage = await testApi.openBreakOverlay();

    await expect(overlayPage.locator(byTestId(testIds.breakMessage))).toBeVisible();
  });

  test('break overlay has end break button', async ({ testApi }) => {
    const overlayPage = await testApi.openBreakOverlay();

    await expect(overlayPage.locator(byTestId(testIds.endBreakButton))).toBeVisible();
  });

  test('clicking end break button closes overlay', async ({ testApi }) => {
    const overlayPage = await testApi.openBreakOverlay();

    // Click end break button
    await overlayPage.locator(byTestId(testIds.endBreakButton)).click();

    // Wait for window to close
    await new Promise((resolve) => setTimeout(resolve, 500));

    expect(overlayPage.isClosed()).toBe(true);
  });

  test('break overlay appears when taking break now', async ({ testApi, electronApp }) => {
    // Take a break
    await testApi.takeBreakNow();

    // Wait for overlay window to appear
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Find the overlay window
    const windows = electronApp.windows();
    const overlayWindow = windows.find((w) => w.url().includes('#/overlay'));

    expect(overlayWindow).toBeTruthy();
    await expect(overlayWindow!.locator(byTestId(testIds.breakOverlay))).toBeVisible();
  });
});
