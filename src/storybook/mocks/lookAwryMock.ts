/**
 * Mock implementation of the LookAwry API for Storybook.
 * Provides controllable mocks for all window.lookAwry methods.
 */

import type {
  LookAwryAPI,
  SerializedTimerState,
  SerializedTimerEvent,
  Settings,
} from '../../preload';

// Default mock timer state
const defaultTimerState: SerializedTimerState = {
  phase: 'working',
  remainingSeconds: 1140, // 19:00
  isPaused: false,
  isSmartPaused: false,
  workDurationSeconds: 1200,
  breakDurationSeconds: 20,
};

// Default mock settings
const defaultSettings: Settings = {
  breakPreset: '20-20-20',
  customWorkDurationMinutes: 20,
  customBreakDurationSeconds: 20,
  smartPauseEnabled: true,
  launchAtLogin: false,
};

// Current mock state (mutable for storybook controls)
let mockTimerState: SerializedTimerState = { ...defaultTimerState };
let mockSettings: Settings = { ...defaultSettings };
let stateUpdateCallbacks: Array<(state: SerializedTimerState) => void> = [];
let eventCallbacks: Array<(event: SerializedTimerEvent) => void> = [];

/**
 * Set the mock timer state for stories.
 */
export function setMockTimerState(state: Partial<SerializedTimerState>) {
  mockTimerState = { ...mockTimerState, ...state };
  // Notify all subscribers
  stateUpdateCallbacks.forEach((cb) => cb(mockTimerState));
}

/**
 * Set the mock settings for stories.
 */
export function setMockSettings(settings: Partial<Settings>) {
  mockSettings = { ...mockSettings, ...settings };
}

/**
 * Emit a mock timer event.
 */
export function emitMockEvent(event: SerializedTimerEvent) {
  eventCallbacks.forEach((cb) => cb(event));
}

/**
 * Reset all mocks to default state.
 */
export function resetMocks() {
  mockTimerState = { ...defaultTimerState };
  mockSettings = { ...defaultSettings };
  stateUpdateCallbacks = [];
  eventCallbacks = [];
}

/**
 * Create mock functions that can be spied on in stories.
 */
export function createMockFunctions() {
  return {
    // Timer controls
    pause: () => {
      console.log('[Mock] timer.pause()');
      setMockTimerState({ isPaused: true });
    },
    resume: () => {
      console.log('[Mock] timer.resume()');
      setMockTimerState({ isPaused: false, isSmartPaused: false });
    },
    takeBreakNow: () => {
      console.log('[Mock] timer.takeBreakNow()');
      setMockTimerState({
        phase: 'inBreak',
        remainingSeconds: mockTimerState.breakDurationSeconds,
        isPaused: false,
      });
    },
    skipBreak: () => {
      console.log('[Mock] timer.skipBreak()');
      setMockTimerState({
        phase: 'working',
        remainingSeconds: mockTimerState.workDurationSeconds,
        isPaused: false,
      });
    },
    endBreakEarly: () => {
      console.log('[Mock] timer.endBreakEarly()');
      setMockTimerState({
        phase: 'working',
        remainingSeconds: mockTimerState.workDurationSeconds,
        isPaused: false,
      });
    },
    // Settings controls
    updatePreset: (preset: string) => {
      console.log('[Mock] settings.updatePreset()', preset);
      setMockSettings({ breakPreset: preset });
    },
    updateSmartPause: (enabled: boolean) => {
      console.log('[Mock] settings.updateSmartPause()', enabled);
      setMockSettings({ smartPauseEnabled: enabled });
    },
    updateLaunchAtLogin: (enabled: boolean) => {
      console.log('[Mock] settings.updateLaunchAtLogin()', enabled);
      setMockSettings({ launchAtLogin: enabled });
    },
    updateCustomWorkDuration: (minutes: number) => {
      console.log('[Mock] settings.updateCustomWorkDuration()', minutes);
      setMockSettings({ customWorkDurationMinutes: minutes });
    },
    updateCustomBreakDuration: (seconds: number) => {
      console.log('[Mock] settings.updateCustomBreakDuration()', seconds);
      setMockSettings({ customBreakDurationSeconds: seconds });
    },
    // Window controls
    close: () => {
      console.log('[Mock] window.close()');
    },
    openSettings: () => {
      console.log('[Mock] window.openSettings()');
    },
  };
}

// Shared mock functions instance
const mockFunctions = createMockFunctions();

/**
 * Setup the mock window.lookAwry API.
 * Call this in preview.ts before stories render.
 */
export function setupMockLookAwryApi() {
  const mockApi: LookAwryAPI = {
    timer: {
      pause: mockFunctions.pause,
      resume: mockFunctions.resume,
      takeBreakNow: mockFunctions.takeBreakNow,
      skipBreak: mockFunctions.skipBreak,
      endBreakEarly: mockFunctions.endBreakEarly,
      getState: () => Promise.resolve({ ...mockTimerState }),
      onStateUpdate: (callback: (state: SerializedTimerState) => void) => {
        stateUpdateCallbacks.push(callback);
        // Return unsubscribe function
        return () => {
          stateUpdateCallbacks = stateUpdateCallbacks.filter(
            (cb) => cb !== callback
          );
        };
      },
      onEvent: (callback: (event: SerializedTimerEvent) => void) => {
        eventCallbacks.push(callback);
        return () => {
          eventCallbacks = eventCallbacks.filter((cb) => cb !== callback);
        };
      },
    },
    settings: {
      get: () => Promise.resolve({ ...mockSettings }),
      update: (settings: Partial<Settings>) => {
        console.log('[Mock] settings.update()', settings);
        setMockSettings(settings);
      },
      updatePreset: mockFunctions.updatePreset,
      updateCustomWorkDuration: mockFunctions.updateCustomWorkDuration,
      updateCustomBreakDuration: mockFunctions.updateCustomBreakDuration,
      updateSmartPause: mockFunctions.updateSmartPause,
      updateLaunchAtLogin: mockFunctions.updateLaunchAtLogin,
      updateWithConfirm: (settings: Partial<Settings>) => {
        console.log('[Mock] settings.updateWithConfirm()', settings);
        setMockSettings(settings);
        return Promise.resolve({ applied: true, reset: false });
      },
    },
    window: {
      close: mockFunctions.close,
      openSettings: mockFunctions.openSettings,
    },
  };

  // Assign to window.lookAwry
  (window as any).lookAwry = mockApi;
}

// Export default state helpers for stories
export { defaultTimerState, defaultSettings };
