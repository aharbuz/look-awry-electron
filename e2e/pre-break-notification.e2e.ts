/**
 * GT-06: Pre-Break Notification Tests
 *
 * Tests the pre-break notification appears and functions correctly.
 */

import { test, testIds, byTestId, expect } from './electron-app';

test.describe('GT-06: Pre-Break Notification', () => {
  test('pre-break notification can be opened', async ({ testApi }) => {
    const notificationPage = await testApi.openPreBreakNotification();
    expect(notificationPage).toBeTruthy();

    await expect(notificationPage.locator(byTestId(testIds.preBreakNotification))).toBeVisible();
  });

  test('pre-break notification shows countdown', async ({ testApi }) => {
    const notificationPage = await testApi.openPreBreakNotification();

    await expect(notificationPage.locator(byTestId(testIds.preBreakCountdown))).toBeVisible();
  });

  test('pre-break notification has take break button', async ({ testApi }) => {
    const notificationPage = await testApi.openPreBreakNotification();

    await expect(notificationPage.locator(byTestId(testIds.preBreakTakeBreakButton))).toBeVisible();
  });

  test('pre-break notification has skip button', async ({ testApi }) => {
    const notificationPage = await testApi.openPreBreakNotification();

    await expect(notificationPage.locator(byTestId(testIds.preBreakSkipButton))).toBeVisible();
  });

  test('clicking take break button triggers break', async ({ testApi }) => {
    const notificationPage = await testApi.openPreBreakNotification();

    // Click take break button
    await notificationPage.locator(byTestId(testIds.preBreakTakeBreakButton)).click();

    // Wait for state to update
    await new Promise((resolve) => setTimeout(resolve, 500));

    const state = await testApi.getTimerState();
    expect(state.phase).toBe('inBreak');
  });

  test('clicking skip button skips the break', async ({ testApi }) => {
    const notificationPage = await testApi.openPreBreakNotification();

    // Click skip button
    await notificationPage.locator(byTestId(testIds.preBreakSkipButton)).click();

    // Wait for window to close and state to update
    await new Promise((resolve) => setTimeout(resolve, 500));

    const state = await testApi.getTimerState();
    expect(state.phase).toBe('working');
  });

  test('pre-break notification appears before break', async ({ testApi, electronApp }) => {
    // Get current state
    const state = await testApi.getTimerState();

    // If we're in working phase, advance timer to 60 seconds before break
    // (The pre-break warning threshold is 60 seconds)
    if (state.phase === 'working') {
      // Advance to 61 seconds before break ends
      const secondsToAdvance = state.remainingSeconds - 61;
      if (secondsToAdvance > 0) {
        await testApi.advanceTimer(secondsToAdvance);
      }

      // Advance one more second to trigger pre-break warning
      await testApi.advanceTimer(1);

      // Wait for notification window to appear
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Find the pre-break notification window
      const windows = electronApp.windows();
      const notificationWindow = windows.find((w) => w.url().includes('#/prebreak'));

      expect(notificationWindow).toBeTruthy();
    }
  });
});
