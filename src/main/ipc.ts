import { ipcMain, IpcMainEvent, IpcMainInvokeEvent, BrowserWindow, dialog } from 'electron';
import { BreakTimer, BreakTimerEvent, Settings, BreakPreset } from '../core';
import { WindowManager } from './WindowManager';

/**
 * IPC Channel names - shared between main and renderer
 */
export const IpcChannels = {
  // Timer state (main -> renderer)
  TIMER_STATE_UPDATE: 'timer:state-update',
  TIMER_EVENT: 'timer:event',

  // Timer controls (renderer -> main)
  TIMER_PAUSE: 'timer:pause',
  TIMER_RESUME: 'timer:resume',
  TIMER_TAKE_BREAK_NOW: 'timer:take-break-now',
  TIMER_SKIP_BREAK: 'timer:skip-break',
  TIMER_END_BREAK_EARLY: 'timer:end-break-early',
  TIMER_GET_STATE: 'timer:get-state',

  // Settings (bidirectional)
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  SETTINGS_UPDATE_PRESET: 'settings:update-preset',
  SETTINGS_UPDATE_CUSTOM_WORK: 'settings:update-custom-work',
  SETTINGS_UPDATE_CUSTOM_BREAK: 'settings:update-custom-break',
  SETTINGS_UPDATE_SMART_PAUSE: 'settings:update-smart-pause',
  SETTINGS_UPDATE_LAUNCH_AT_LOGIN: 'settings:update-launch-at-login',
  SETTINGS_UPDATE_WITH_CONFIRM: 'settings:update-with-confirm',

  // Window controls (renderer -> main)
  WINDOW_CLOSE: 'window:close',
  WINDOW_OPEN_SETTINGS: 'window:open-settings',
} as const;

/**
 * Type for IPC channel names
 */
export type IpcChannel = (typeof IpcChannels)[keyof typeof IpcChannels];

/**
 * Payload types for IPC messages
 */
export interface IpcPayloads {
  [IpcChannels.TIMER_STATE_UPDATE]: {
    phase: string;
    remainingSeconds: number;
    isPaused: boolean;
    isSmartPaused: boolean;
  };
  [IpcChannels.TIMER_EVENT]: BreakTimerEvent;
  [IpcChannels.SETTINGS_GET]: Settings;
  [IpcChannels.SETTINGS_UPDATE]: Partial<Settings>;
  [IpcChannels.SETTINGS_UPDATE_PRESET]: BreakPreset;
  [IpcChannels.SETTINGS_UPDATE_CUSTOM_WORK]: number;
  [IpcChannels.SETTINGS_UPDATE_CUSTOM_BREAK]: number;
  [IpcChannels.SETTINGS_UPDATE_SMART_PAUSE]: boolean;
  [IpcChannels.SETTINGS_UPDATE_LAUNCH_AT_LOGIN]: boolean;
}

/**
 * IPC handler dependencies
 */
export interface IpcHandlerDependencies {
  timer: BreakTimer;
  windowManager: WindowManager;
  onSettingsChange: (settings: Partial<Settings>) => void;
}

/**
 * Register all IPC handlers
 */
export function registerIpcHandlers(deps: IpcHandlerDependencies): void {
  const { timer, windowManager, onSettingsChange } = deps;

  // Timer controls
  ipcMain.on(IpcChannels.TIMER_PAUSE, () => {
    timer.pause();
  });

  ipcMain.on(IpcChannels.TIMER_RESUME, () => {
    timer.resume();
  });

  ipcMain.on(IpcChannels.TIMER_TAKE_BREAK_NOW, () => {
    timer.startBreakNow();
  });

  ipcMain.on(IpcChannels.TIMER_SKIP_BREAK, () => {
    timer.skipBreak();
  });

  ipcMain.on(IpcChannels.TIMER_END_BREAK_EARLY, () => {
    timer.endBreakEarly();
  });

  // Timer state query (invoke/handle pattern for async response)
  ipcMain.handle(IpcChannels.TIMER_GET_STATE, () => {
    const state = timer.state;
    return {
      phase: state.phase,
      remainingSeconds: state.remainingSeconds,
      isPaused: state.isPaused,
      isSmartPaused: state.isSmartPaused,
      workDurationSeconds: state.workDurationSeconds,
      breakDurationSeconds: state.breakDurationSeconds,
    };
  });

  // Settings queries
  ipcMain.handle(IpcChannels.SETTINGS_GET, () => {
    return timer.settings;
  });

  // Settings updates
  ipcMain.on(
    IpcChannels.SETTINGS_UPDATE,
    (_event: IpcMainEvent, settings: Partial<Settings>) => {
      onSettingsChange(settings);
    }
  );

  ipcMain.on(
    IpcChannels.SETTINGS_UPDATE_PRESET,
    (_event: IpcMainEvent, preset: BreakPreset) => {
      onSettingsChange({ breakPreset: preset });
    }
  );

  ipcMain.on(
    IpcChannels.SETTINGS_UPDATE_CUSTOM_WORK,
    (_event: IpcMainEvent, minutes: number) => {
      onSettingsChange({ customWorkDurationMinutes: minutes });
    }
  );

  ipcMain.on(
    IpcChannels.SETTINGS_UPDATE_CUSTOM_BREAK,
    (_event: IpcMainEvent, seconds: number) => {
      onSettingsChange({ customBreakDurationSeconds: seconds });
    }
  );

  ipcMain.on(
    IpcChannels.SETTINGS_UPDATE_SMART_PAUSE,
    (_event: IpcMainEvent, enabled: boolean) => {
      onSettingsChange({ smartPauseEnabled: enabled });
    }
  );

  ipcMain.on(
    IpcChannels.SETTINGS_UPDATE_LAUNCH_AT_LOGIN,
    (_event: IpcMainEvent, enabled: boolean) => {
      onSettingsChange({ launchAtLogin: enabled });
    }
  );

  // Settings update with confirmation dialog
  ipcMain.handle(
    IpcChannels.SETTINGS_UPDATE_WITH_CONFIRM,
    async (_event: IpcMainInvokeEvent, partialSettings: Partial<Settings>) => {
      // In test mode, skip the dialog and auto-apply with reset
      if (process.env.NODE_ENV === 'test') {
        onSettingsChange(partialSettings);
        timer.resetTimer();
        return { applied: true, reset: true };
      }

      const result = await dialog.showMessageBox({
        type: 'question',
        buttons: ['Reset Timer', 'Keep Current', 'Cancel'],
        defaultId: 0,
        cancelId: 2,
        title: 'Reset Timer?',
        message: 'You changed the break schedule.',
        detail: 'Reset the timer with new settings, or keep your current progress?',
      });

      if (result.response === 2) {
        return { applied: false };
      }

      onSettingsChange(partialSettings);
      if (result.response === 0) {
        timer.resetTimer();
      }

      return { applied: true, reset: result.response === 0 };
    }
  );

  // Window controls
  ipcMain.on(IpcChannels.WINDOW_CLOSE, (event: IpcMainEvent) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    if (window) {
      window.close();
    }
  });

  ipcMain.on(IpcChannels.WINDOW_OPEN_SETTINGS, () => {
    windowManager.showSettingsWindow();
  });
}

/**
 * Unregister all IPC handlers (for cleanup/testing)
 */
export function unregisterIpcHandlers(): void {
  ipcMain.removeAllListeners(IpcChannels.TIMER_PAUSE);
  ipcMain.removeAllListeners(IpcChannels.TIMER_RESUME);
  ipcMain.removeAllListeners(IpcChannels.TIMER_TAKE_BREAK_NOW);
  ipcMain.removeAllListeners(IpcChannels.TIMER_SKIP_BREAK);
  ipcMain.removeAllListeners(IpcChannels.TIMER_END_BREAK_EARLY);
  ipcMain.removeHandler(IpcChannels.TIMER_GET_STATE);
  ipcMain.removeHandler(IpcChannels.SETTINGS_GET);
  ipcMain.removeAllListeners(IpcChannels.SETTINGS_UPDATE);
  ipcMain.removeAllListeners(IpcChannels.SETTINGS_UPDATE_PRESET);
  ipcMain.removeAllListeners(IpcChannels.SETTINGS_UPDATE_CUSTOM_WORK);
  ipcMain.removeAllListeners(IpcChannels.SETTINGS_UPDATE_CUSTOM_BREAK);
  ipcMain.removeAllListeners(IpcChannels.SETTINGS_UPDATE_SMART_PAUSE);
  ipcMain.removeAllListeners(IpcChannels.SETTINGS_UPDATE_LAUNCH_AT_LOGIN);
  ipcMain.removeHandler(IpcChannels.SETTINGS_UPDATE_WITH_CONFIRM);
  ipcMain.removeAllListeners(IpcChannels.WINDOW_CLOSE);
  ipcMain.removeAllListeners(IpcChannels.WINDOW_OPEN_SETTINGS);
}
