/**
 * GT-03, GT-04: Settings Window Tests
 *
 * Tests the settings window opens correctly and preset selection works.
 */

import { test, testIds, byTestId, expect } from './electron-app';

test.describe('GT-03: Settings Window Opens', () => {
  test('can open settings window', async ({ testApi }) => {
    const settingsPage = await testApi.openSettings();
    expect(settingsPage).toBeTruthy();

    // Check the settings window container is visible
    await expect(settingsPage.locator(byTestId(testIds.settingsWindow))).toBeVisible();
  });

  test('settings window has preset picker', async ({ testApi }) => {
    const settingsPage = await testApi.openSettings();

    await expect(settingsPage.locator(byTestId(testIds.presetPicker))).toBeVisible();
  });

  test('settings window has toggles', async ({ testApi }) => {
    const settingsPage = await testApi.openSettings();

    await expect(settingsPage.locator(byTestId(testIds.smartPauseToggle))).toBeVisible();
    await expect(settingsPage.locator(byTestId(testIds.launchAtLoginToggle))).toBeVisible();
  });

  test('settings window can be closed', async ({ testApi }) => {
    const settingsPage = await testApi.openSettings();

    // Click the close button
    await settingsPage.locator(byTestId(testIds.closeSettingsButton)).click();

    // Wait for window to close
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Window should be destroyed
    expect(settingsPage.isClosed()).toBe(true);
  });
});

test.describe('GT-04: Preset Selection', () => {
  test('can select 20-20-20 preset', async ({ testApi }) => {
    const settingsPage = await testApi.openSettings();

    // Click the 20-20-20 preset option
    await settingsPage.locator(byTestId(testIds.presetOption202020)).click();

    // Verify it's selected (should have active class or similar)
    await expect(settingsPage.locator(byTestId(testIds.presetOption202020))).toHaveClass(/active|selected/);
  });

  test('can select Pomodoro preset', async ({ testApi }) => {
    const settingsPage = await testApi.openSettings();

    // Click the Pomodoro preset option
    await settingsPage.locator(byTestId(testIds.presetOptionPomodoro)).click();

    // Verify it's selected
    await expect(settingsPage.locator(byTestId(testIds.presetOptionPomodoro))).toHaveClass(/active|selected/);
  });

  test('can select Custom preset and inputs appear', async ({ testApi }) => {
    const settingsPage = await testApi.openSettings();

    // Click the Custom preset option
    await settingsPage.locator(byTestId(testIds.presetOptionCustom)).click();

    // Verify custom inputs are visible
    await expect(settingsPage.locator(byTestId(testIds.customWorkInput))).toBeVisible();
    await expect(settingsPage.locator(byTestId(testIds.customBreakInput))).toBeVisible();
  });

  test('can enter custom work duration', async ({ testApi }) => {
    const settingsPage = await testApi.openSettings();

    // Select custom preset
    await settingsPage.locator(byTestId(testIds.presetOptionCustom)).click();

    // Clear and enter new value
    const workInput = settingsPage.locator(byTestId(testIds.customWorkInput));
    await workInput.fill('30');

    // Verify value
    await expect(workInput).toHaveValue('30');
  });

  test('can enter custom break duration', async ({ testApi }) => {
    const settingsPage = await testApi.openSettings();

    // Select custom preset
    await settingsPage.locator(byTestId(testIds.presetOptionCustom)).click();

    // Clear and enter new value
    const breakInput = settingsPage.locator(byTestId(testIds.customBreakInput));
    await breakInput.fill('10');

    // Verify value
    await expect(breakInput).toHaveValue('10');
  });
});
