/**
 * Preload script - runs in a sandboxed renderer context before web content loads.
 * Uses contextBridge to expose a safe API to the renderer.
 *
 * @see https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
 */

import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

/**
 * IPC Channel names - must match main/ipc.ts
 */
const IpcChannels = {
  TIMER_STATE_UPDATE: 'timer:state-update',
  TIMER_EVENT: 'timer:event',
  TIMER_PAUSE: 'timer:pause',
  TIMER_RESUME: 'timer:resume',
  TIMER_TAKE_BREAK_NOW: 'timer:take-break-now',
  TIMER_SKIP_BREAK: 'timer:skip-break',
  TIMER_END_BREAK_EARLY: 'timer:end-break-early',
  TIMER_GET_STATE: 'timer:get-state',
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  SETTINGS_UPDATE_PRESET: 'settings:update-preset',
  SETTINGS_UPDATE_CUSTOM_WORK: 'settings:update-custom-work',
  SETTINGS_UPDATE_CUSTOM_BREAK: 'settings:update-custom-break',
  SETTINGS_UPDATE_SMART_PAUSE: 'settings:update-smart-pause',
  SETTINGS_UPDATE_LAUNCH_AT_LOGIN: 'settings:update-launch-at-login',
  SETTINGS_UPDATE_WITH_CONFIRM: 'settings:update-with-confirm',
  WINDOW_CLOSE: 'window:close',
  WINDOW_OPEN_SETTINGS: 'window:open-settings',
} as const;

/**
 * Timer state interface (serializable version)
 */
export interface SerializedTimerState {
  phase: string;
  remainingSeconds: number;
  isPaused: boolean;
  isSmartPaused: boolean;
  workDurationSeconds: number;
  breakDurationSeconds: number;
}

/**
 * Timer event interface (serializable version)
 */
export interface SerializedTimerEvent {
  type: string;
  state?: SerializedTimerState;
  secondsRemaining?: number;
}

/**
 * Settings interface (matches core/Settings.ts)
 */
export interface Settings {
  breakPreset: string;
  customWorkDurationMinutes: number;
  customBreakDurationSeconds: number;
  smartPauseEnabled: boolean;
  launchAtLogin: boolean;
}

/**
 * API exposed to renderer via window.lookAwry
 */
export interface LookAwryAPI {
  // Timer controls
  timer: {
    pause: () => void;
    resume: () => void;
    takeBreakNow: () => void;
    skipBreak: () => void;
    endBreakEarly: () => void;
    getState: () => Promise<SerializedTimerState>;
    onStateUpdate: (callback: (state: SerializedTimerState) => void) => () => void;
    onEvent: (callback: (event: SerializedTimerEvent) => void) => () => void;
  };

  // Settings
  settings: {
    get: () => Promise<Settings>;
    update: (settings: Partial<Settings>) => void;
    updatePreset: (preset: string) => void;
    updateCustomWorkDuration: (minutes: number) => void;
    updateCustomBreakDuration: (seconds: number) => void;
    updateSmartPause: (enabled: boolean) => void;
    updateLaunchAtLogin: (enabled: boolean) => void;
    updateWithConfirm: (settings: Partial<Settings>) => Promise<{ applied: boolean; reset?: boolean }>;
  };

  // Window controls
  window: {
    close: () => void;
    openSettings: () => void;
  };
}

// Create the API object
const api: LookAwryAPI = {
  timer: {
    pause: () => ipcRenderer.send(IpcChannels.TIMER_PAUSE),
    resume: () => ipcRenderer.send(IpcChannels.TIMER_RESUME),
    takeBreakNow: () => ipcRenderer.send(IpcChannels.TIMER_TAKE_BREAK_NOW),
    skipBreak: () => ipcRenderer.send(IpcChannels.TIMER_SKIP_BREAK),
    endBreakEarly: () => ipcRenderer.send(IpcChannels.TIMER_END_BREAK_EARLY),
    getState: () => ipcRenderer.invoke(IpcChannels.TIMER_GET_STATE),

    onStateUpdate: (callback: (state: SerializedTimerState) => void) => {
      const handler = (_event: IpcRendererEvent, state: SerializedTimerState) => {
        callback(state);
      };
      ipcRenderer.on(IpcChannels.TIMER_STATE_UPDATE, handler);
      // Return unsubscribe function
      return () => {
        ipcRenderer.removeListener(IpcChannels.TIMER_STATE_UPDATE, handler);
      };
    },

    onEvent: (callback: (event: SerializedTimerEvent) => void) => {
      const handler = (_event: IpcRendererEvent, timerEvent: SerializedTimerEvent) => {
        callback(timerEvent);
      };
      ipcRenderer.on(IpcChannels.TIMER_EVENT, handler);
      // Return unsubscribe function
      return () => {
        ipcRenderer.removeListener(IpcChannels.TIMER_EVENT, handler);
      };
    },
  },

  settings: {
    get: () => ipcRenderer.invoke(IpcChannels.SETTINGS_GET),
    update: (settings: Partial<Settings>) =>
      ipcRenderer.send(IpcChannels.SETTINGS_UPDATE, settings),
    updatePreset: (preset: string) =>
      ipcRenderer.send(IpcChannels.SETTINGS_UPDATE_PRESET, preset),
    updateCustomWorkDuration: (minutes: number) =>
      ipcRenderer.send(IpcChannels.SETTINGS_UPDATE_CUSTOM_WORK, minutes),
    updateCustomBreakDuration: (seconds: number) =>
      ipcRenderer.send(IpcChannels.SETTINGS_UPDATE_CUSTOM_BREAK, seconds),
    updateSmartPause: (enabled: boolean) =>
      ipcRenderer.send(IpcChannels.SETTINGS_UPDATE_SMART_PAUSE, enabled),
    updateLaunchAtLogin: (enabled: boolean) =>
      ipcRenderer.send(IpcChannels.SETTINGS_UPDATE_LAUNCH_AT_LOGIN, enabled),
    updateWithConfirm: (settings: Partial<Settings>) =>
      ipcRenderer.invoke(IpcChannels.SETTINGS_UPDATE_WITH_CONFIRM, settings),
  },

  window: {
    close: () => ipcRenderer.send(IpcChannels.WINDOW_CLOSE),
    openSettings: () => ipcRenderer.send(IpcChannels.WINDOW_OPEN_SETTINGS),
  },
};

// Expose the API to the renderer process
contextBridge.exposeInMainWorld('lookAwry', api);

// TypeScript declaration for window.lookAwry
declare global {
  interface Window {
    lookAwry: LookAwryAPI;
  }
}
