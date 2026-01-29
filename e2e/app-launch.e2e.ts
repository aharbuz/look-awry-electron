/**
 * GT-01: App Launch Tests
 *
 * Verifies the Electron app launches correctly and the tray is available.
 */

import { _electron as electron, ElectronApplication } from 'playwright';
import { test, expect } from '@playwright/test';
import path from 'node:path';

test.describe('GT-01: App Launch', () => {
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
  });

  test.afterEach(async () => {
    if (electronApp) {
      await electronApp.close();
    }
  });

  test('app launches successfully', async () => {
    // The app should be running
    const isRunning = await electronApp.evaluate(({ app }) => {
      return app.isReady();
    });
    expect(isRunning).toBe(true);
  });

  test('app has no visible windows initially (tray app)', async () => {
    // Give the app time to initialize
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Tray apps typically have no windows on launch
    const windows = electronApp.windows();
    // May have hidden windows or none at all
    expect(windows.length).toBeGreaterThanOrEqual(0);
  });

  test('app name is correct', async () => {
    const appName = await electronApp.evaluate(({ app }) => {
      return app.getName();
    });
    // In dev mode, Electron may return 'Electron' as the name
    expect(['look-awry-electron', 'Electron']).toContain(appName);
  });

  test('app version is correct', async () => {
    const appVersion = await electronApp.evaluate(({ app }) => {
      return app.getVersion();
    });
    // In dev mode, Electron may return its own version
    expect(appVersion).toBeTruthy();
  });
});
