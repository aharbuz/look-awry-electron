/**
 * GT-02, GT-07: Timer Tests
 *
 * Tests the timer countdown and pause/resume functionality.
 */

import { _electron as electron, ElectronApplication } from 'playwright';
import { test, expect } from '@playwright/test';
import path from 'node:path';

// Helper to get timer state from the global app
async function getTimerState(app: ElectronApplication) {
  return app.evaluate(() => {
    const appInstance = (global as unknown as { lookAwryApp: { timer: { state: unknown } } }).lookAwryApp;
    return appInstance?.timer?.state as {
      phase: string;
      remainingSeconds: number;
      isPaused: boolean;
    };
  });
}

// Helper to advance timer
// Note: First arg to evaluate callback is the Electron module, second is our arg
async function advanceTimer(app: ElectronApplication, seconds: number) {
  await app.evaluate((_electron, s) => {
    const appInstance = (global as unknown as { lookAwryApp: { timer: { simulateTicks: (n: number) => void } } }).lookAwryApp;
    appInstance?.timer?.simulateTicks(s);
  }, seconds);
}

// Helper to pause timer
async function pauseTimer(app: ElectronApplication) {
  await app.evaluate(() => {
    const appInstance = (global as unknown as { lookAwryApp: { timer: { pause: () => void } } }).lookAwryApp;
    appInstance?.timer?.pause();
  });
}

// Helper to resume timer
async function resumeTimer(app: ElectronApplication) {
  await app.evaluate(() => {
    const appInstance = (global as unknown as { lookAwryApp: { timer: { resume: () => void } } }).lookAwryApp;
    appInstance?.timer?.resume();
  });
}

test.describe('GT-02: Timer Countdown', () => {
  let electronApp: ElectronApplication;

  test.beforeEach(async () => {
    const mainPath = path.join(__dirname, '../.vite/build/main.js');
    electronApp = await electron.launch({
      args: [mainPath],
      env: {
        ...process.env,
        NODE_ENV: 'test',
      },
    });
    await new Promise((resolve) => setTimeout(resolve, 2000));
  });

  test.afterEach(async () => {
    if (electronApp) {
      // Destroy all windows first to avoid blocking (use the electron module from first arg)
      await electronApp.evaluate(({ BrowserWindow }) => {
        BrowserWindow.getAllWindows().forEach((win) => win.destroy());
      });
      await electronApp.close();
    }
  });

  test('timer starts in working phase', async () => {
    const state = await getTimerState(electronApp);
    expect(state.phase).toBe('working');
    expect(state.remainingSeconds).toBeGreaterThan(0);
  });

  test('timer countdown decreases when ticked', async () => {
    const initialState = await getTimerState(electronApp);
    const initialSeconds = initialState.remainingSeconds;

    // Advance timer by 5 seconds
    await advanceTimer(electronApp, 5);

    const newState = await getTimerState(electronApp);
    expect(newState.remainingSeconds).toBe(initialSeconds - 5);
  });

  test('timer transitions to break when work period ends', async () => {
    // Use fastForwardToBreak to immediately trigger break
    await electronApp.evaluate(() => {
      const appInstance = (global as unknown as { lookAwryApp: { timer: { fastForwardToBreak: () => void } } }).lookAwryApp;
      appInstance?.timer?.fastForwardToBreak();
    });

    const newState = await getTimerState(electronApp);
    expect(newState.phase).toBe('inBreak');

    // Clean up: end the break so the app can close cleanly
    await electronApp.evaluate(() => {
      const appInstance = (global as unknown as { lookAwryApp: { timer: { endBreakEarly: () => void } } }).lookAwryApp;
      appInstance?.timer?.endBreakEarly();
    });
  });
});

test.describe('GT-07: Pause/Resume', () => {
  let electronApp: ElectronApplication;

  test.beforeEach(async () => {
    const mainPath = path.join(__dirname, '../.vite/build/main.js');
    electronApp = await electron.launch({
      args: [mainPath],
      env: {
        ...process.env,
        NODE_ENV: 'test',
      },
    });
    await new Promise((resolve) => setTimeout(resolve, 2000));
  });

  test.afterEach(async () => {
    if (electronApp) {
      // Destroy all windows first to avoid blocking (use the electron module from first arg)
      await electronApp.evaluate(({ BrowserWindow }) => {
        BrowserWindow.getAllWindows().forEach((win) => win.destroy());
      });
      await electronApp.close();
    }
  });

  test('timer can be paused', async () => {
    // Verify timer is running
    const beforePause = await getTimerState(electronApp);
    expect(beforePause.isPaused).toBe(false);

    // Pause the timer
    await pauseTimer(electronApp);

    const afterPause = await getTimerState(electronApp);
    expect(afterPause.isPaused).toBe(true);
  });

  test('paused timer does not countdown', async () => {
    // Pause the timer
    await pauseTimer(electronApp);

    const beforeAdvance = await getTimerState(electronApp);
    const initialSeconds = beforeAdvance.remainingSeconds;

    // Advance timer (ticks should not count when paused)
    await advanceTimer(electronApp, 5);

    const afterAdvance = await getTimerState(electronApp);
    expect(afterAdvance.remainingSeconds).toBe(initialSeconds);
  });

  test('timer can be resumed', async () => {
    // Pause first
    await pauseTimer(electronApp);
    expect((await getTimerState(electronApp)).isPaused).toBe(true);

    // Resume
    await resumeTimer(electronApp);

    const afterResume = await getTimerState(electronApp);
    expect(afterResume.isPaused).toBe(false);
  });

  test('resumed timer continues countdown', async () => {
    // Pause and resume
    await pauseTimer(electronApp);
    await resumeTimer(electronApp);

    const beforeAdvance = await getTimerState(electronApp);
    const initialSeconds = beforeAdvance.remainingSeconds;

    // Advance timer
    await advanceTimer(electronApp, 3);

    const afterAdvance = await getTimerState(electronApp);
    expect(afterAdvance.remainingSeconds).toBe(initialSeconds - 3);
  });
});
