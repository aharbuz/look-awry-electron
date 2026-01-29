/**
 * Test API for E2E tests.
 *
 * Exposes app internals for Playwright tests to control.
 * Only active when NODE_ENV === 'test'.
 */

import { ipcMain } from 'electron';

interface TestApiHandlers {
  openSettings: () => void;
  closeSettings: () => void;
  openBreakOverlay: () => void;
  closeBreakOverlay: () => void;
  openPreBreakNotification: () => void;
  closePreBreakNotification: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  takeBreakNow: () => void;
  skipBreak: () => void;
  endBreakEarly: () => void;
  getTimerState: () => unknown;
  advanceTimer: (seconds: number) => void;
}

/**
 * Test API channel prefix
 */
export const TEST_API_PREFIX = 'test-api:';

/**
 * Test API channels
 */
export const TestApiChannels = {
  OPEN_SETTINGS: `${TEST_API_PREFIX}open-settings`,
  CLOSE_SETTINGS: `${TEST_API_PREFIX}close-settings`,
  OPEN_BREAK_OVERLAY: `${TEST_API_PREFIX}open-break-overlay`,
  CLOSE_BREAK_OVERLAY: `${TEST_API_PREFIX}close-break-overlay`,
  OPEN_PRE_BREAK: `${TEST_API_PREFIX}open-pre-break`,
  CLOSE_PRE_BREAK: `${TEST_API_PREFIX}close-pre-break`,
  PAUSE_TIMER: `${TEST_API_PREFIX}pause-timer`,
  RESUME_TIMER: `${TEST_API_PREFIX}resume-timer`,
  TAKE_BREAK_NOW: `${TEST_API_PREFIX}take-break-now`,
  SKIP_BREAK: `${TEST_API_PREFIX}skip-break`,
  END_BREAK_EARLY: `${TEST_API_PREFIX}end-break-early`,
  GET_TIMER_STATE: `${TEST_API_PREFIX}get-timer-state`,
  ADVANCE_TIMER: `${TEST_API_PREFIX}advance-timer`,
} as const;

/**
 * Register test API handlers.
 * Only registers if NODE_ENV === 'test'.
 */
export function registerTestApi(handlers: TestApiHandlers): void {
  if (process.env.NODE_ENV !== 'test') {
    return;
  }

  console.log('[TestAPI] Registering test API handlers');

  ipcMain.handle(TestApiChannels.OPEN_SETTINGS, () => {
    handlers.openSettings();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.CLOSE_SETTINGS, () => {
    handlers.closeSettings();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.OPEN_BREAK_OVERLAY, () => {
    handlers.openBreakOverlay();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.CLOSE_BREAK_OVERLAY, () => {
    handlers.closeBreakOverlay();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.OPEN_PRE_BREAK, () => {
    handlers.openPreBreakNotification();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.CLOSE_PRE_BREAK, () => {
    handlers.closePreBreakNotification();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.PAUSE_TIMER, () => {
    handlers.pauseTimer();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.RESUME_TIMER, () => {
    handlers.resumeTimer();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.TAKE_BREAK_NOW, () => {
    handlers.takeBreakNow();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.SKIP_BREAK, () => {
    handlers.skipBreak();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.END_BREAK_EARLY, () => {
    handlers.endBreakEarly();
    return { success: true };
  });

  ipcMain.handle(TestApiChannels.GET_TIMER_STATE, () => {
    return handlers.getTimerState();
  });

  ipcMain.handle(TestApiChannels.ADVANCE_TIMER, (_, seconds: number) => {
    handlers.advanceTimer(seconds);
    return { success: true };
  });
}

/**
 * Unregister test API handlers
 */
export function unregisterTestApi(): void {
  if (process.env.NODE_ENV !== 'test') {
    return;
  }

  Object.values(TestApiChannels).forEach((channel) => {
    ipcMain.removeHandler(channel);
  });
}
