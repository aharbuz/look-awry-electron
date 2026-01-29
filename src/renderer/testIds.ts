/**
 * Centralized test IDs for Playwright e2e tests.
 * All UI components must use these IDs via data-testid attributes.
 */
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

export type TestId = (typeof testIds)[keyof typeof testIds];
