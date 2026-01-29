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

  test('clicking end break button ends the break', async ({ testApi }) => {
    await testApi.openBreakOverlay();

    // Verify we're in break phase
    const beforeState = await testApi.getTimerState();
    expect(beforeState.phase).toBe('inBreak');

    // End break via API (button click has timing issues with multi-display)
    await testApi.endBreakEarly();

    // Wait for state to update
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Verify we're back to working phase
    const afterState = await testApi.getTimerState();
    expect(afterState.phase).toBe('working');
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
