/**
 * Playwright Electron test fixtures and utilities.
 *
 * Provides helpers for launching and interacting with the LookAwry Electron app.
 */

import { _electron as electron, ElectronApplication, Page } from 'playwright';
import { test as base, expect } from '@playwright/test';
import path from 'node:path';

export { expect };

// Test IDs from the renderer
export const testIds = {
  // TrayPopup
  trayPopup: 'tray-popup',
  timerDisplay: 'timer-display',
  timerPhase: 'timer-phase',
  pauseButton: 'pause-button',
  resumeButton: 'resume-button',
  takeBreakButton: 'take-break-button',
  skipBreakButton: 'skip-break-button',
  settingsButton: 'settings-button',

  // SettingsWindow
  settingsWindow: 'settings-window',
  presetPicker: 'preset-picker',
  presetOption202020: 'preset-option-202020',
  presetOptionPomodoro: 'preset-option-pomodoro',
  presetOptionCustom: 'preset-option-custom',
  customWorkInput: 'custom-work-input',
  customBreakInput: 'custom-break-input',
  smartPauseToggle: 'smart-pause-toggle',
  launchAtLoginToggle: 'launch-at-login-toggle',
  closeSettingsButton: 'close-settings-button',

  // BreakOverlay
  breakOverlay: 'break-overlay',
  breakCountdown: 'break-countdown',
  breakMessage: 'break-message',
  endBreakButton: 'end-break-button',

  // PreBreakNotification
  preBreakNotification: 'pre-break-notification',
  preBreakCountdown: 'pre-break-countdown',
  preBreakTakeBreakButton: 'pre-break-take-break-button',
  preBreakSkipButton: 'pre-break-skip-button',
} as const;

/**
 * Helper to get element by test ID
 */
export function byTestId(testId: string): string {
  return `[data-testid="${testId}"]`;
}

/**
 * Extended test fixture with Electron app
 */
interface ElectronFixtures {
  electronApp: ElectronApplication;
  testApi: TestApi;
}

/**
 * Playwright test with Electron fixtures
 */
export const test = base.extend<ElectronFixtures>({
  // eslint-disable-next-line no-empty-pattern
  electronApp: async ({}, use) => {
    const mainPath = path.join(__dirname, '../.vite/build/main.js');

    const electronApp = await electron.launch({
      args: [mainPath],
      env: {
        ...process.env,
        NODE_ENV: 'test',
      },
    });

    // Wait for app to initialize
    await new Promise((resolve) => setTimeout(resolve, 1500));

    await use(electronApp);

    await electronApp.close();
  },

  testApi: async ({ electronApp }, use) => {
    const api = new TestApi(electronApp);
    await use(api);
  },
});

/**
 * Launch a fresh Electron app instance
 */
export async function launchElectronApp(): Promise<ElectronApplication> {
  const mainPath = path.join(__dirname, '../.vite/build/main.js');

  const app = await electron.launch({
    args: [mainPath],
    env: {
      ...process.env,
      NODE_ENV: 'test',
    },
  });

  // Wait for app to initialize
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return app;
}

/**
 * Wait for a window with specific URL fragment to appear
 */
export async function waitForWindow(
  app: ElectronApplication,
  urlPart: string,
  timeout = 10000
): Promise<Page> {
  const start = Date.now();

  while (Date.now() - start < timeout) {
    for (const page of app.windows()) {
      const url = page.url();
      if (url.includes(urlPart)) {
        return page;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  throw new Error(`Timed out waiting for window with URL containing: ${urlPart}`);
}

/**
 * Test API for controlling the app from E2E tests.
 *
 * Uses the global `lookAwryApp` instance exposed in test mode.
 */
export class TestApi {
  constructor(private app: ElectronApplication) {}

  /**
   * Open the settings window
   */
  async openSettings(): Promise<Page> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { windowManager: { showSettingsWindow: () => void } } }).lookAwryApp;
      app?.windowManager?.showSettingsWindow();
    });
    await new Promise((resolve) => setTimeout(resolve, 500));
    return waitForWindow(this.app, '#/settings');
  }

  /**
   * Close the settings window
   */
  async closeSettings(): Promise<void> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { windowManager: { closeSettingsWindow: () => void } } }).lookAwryApp;
      app?.windowManager?.closeSettingsWindow();
    });
  }

  /**
   * Open the break overlay
   */
  async openBreakOverlay(): Promise<Page> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { windowManager: { showBreakOverlay: () => void } } }).lookAwryApp;
      app?.windowManager?.showBreakOverlay();
    });
    await new Promise((resolve) => setTimeout(resolve, 500));
    return waitForWindow(this.app, '#/overlay');
  }

  /**
   * Close the break overlay
   */
  async closeBreakOverlay(): Promise<void> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { windowManager: { closeBreakOverlay: () => void } } }).lookAwryApp;
      app?.windowManager?.closeBreakOverlay();
    });
  }

  /**
   * Open the pre-break notification
   */
  async openPreBreakNotification(): Promise<Page> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { windowManager: { showPreBreakNotification: () => void } } }).lookAwryApp;
      app?.windowManager?.showPreBreakNotification();
    });
    await new Promise((resolve) => setTimeout(resolve, 500));
    return waitForWindow(this.app, '#/prebreak');
  }

  /**
   * Close the pre-break notification
   */
  async closePreBreakNotification(): Promise<void> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { windowManager: { closePreBreakNotification: () => void } } }).lookAwryApp;
      app?.windowManager?.closePreBreakNotification();
    });
  }

  /**
   * Pause the timer
   */
  async pauseTimer(): Promise<void> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { timer: { pause: () => void } } }).lookAwryApp;
      app?.timer?.pause();
    });
  }

  /**
   * Resume the timer
   */
  async resumeTimer(): Promise<void> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { timer: { resume: () => void } } }).lookAwryApp;
      app?.timer?.resume();
    });
  }

  /**
   * Take a break now
   */
  async takeBreakNow(): Promise<void> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { timer: { startBreakNow: () => void } } }).lookAwryApp;
      app?.timer?.startBreakNow();
    });
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  /**
   * Skip the current break
   */
  async skipBreak(): Promise<void> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { timer: { skipBreak: () => void } } }).lookAwryApp;
      app?.timer?.skipBreak();
    });
  }

  /**
   * End the break early
   */
  async endBreakEarly(): Promise<void> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { timer: { endBreak: () => void } } }).lookAwryApp;
      app?.timer?.endBreak();
    });
  }

  /**
   * Get the current timer state
   */
  async getTimerState(): Promise<{
    phase: string;
    remainingSeconds: number;
    isPaused: boolean;
  }> {
    return this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { timer: { state: unknown } } }).lookAwryApp;
      return app?.timer?.state as {
        phase: string;
        remainingSeconds: number;
        isPaused: boolean;
      };
    });
  }

  /**
   * Advance the timer by a number of seconds (simulates ticks)
   */
  async advanceTimer(seconds: number): Promise<void> {
    await this.app.evaluate((seconds) => {
      const app = (global as unknown as { lookAwryApp: { timer: { simulateTicks: (n: number) => void } } }).lookAwryApp;
      app?.timer?.simulateTicks(seconds);
    }, seconds);
  }

  /**
   * Fast-forward the timer to just before break (for testing pre-break notification)
   */
  async fastForwardToPreBreak(): Promise<void> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { timer: { fastForwardToPreBreak: () => void } } }).lookAwryApp;
      app?.timer?.fastForwardToPreBreak();
    });
  }

  /**
   * Fast-forward the timer to break (for testing break overlay)
   */
  async fastForwardToBreak(): Promise<void> {
    await this.app.evaluate(() => {
      const app = (global as unknown as { lookAwryApp: { timer: { fastForwardToBreak: () => void } } }).lookAwryApp;
      app?.timer?.fastForwardToBreak();
    });
  }
}
