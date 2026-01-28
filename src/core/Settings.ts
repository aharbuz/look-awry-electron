import {
  BreakPreset,
  getPresetWorkDurationMinutes,
  getPresetBreakDurationSeconds,
  getPresetDisplayName,
} from './BreakPreset';

/**
 * Protocol for settings storage, enabling test mocks
 */
export interface SettingsStorage {
  get<T>(key: string): T | undefined;
  set<T>(key: string, value: T): void;
  delete(key: string): void;
}

/**
 * In-memory settings storage for testing
 */
export class InMemoryStorage implements SettingsStorage {
  private storage: Map<string, unknown> = new Map();

  get<T>(key: string): T | undefined {
    return this.storage.get(key) as T | undefined;
  }

  set<T>(key: string, value: T): void {
    this.storage.set(key, value);
  }

  delete(key: string): void {
    this.storage.delete(key);
  }
}

/**
 * Application settings
 */
export interface Settings {
  breakPreset: BreakPreset;
  customWorkDurationMinutes: number;
  customBreakDurationSeconds: number;
  smartPauseEnabled: boolean;
  launchAtLogin: boolean;
}

/**
 * Create default settings
 */
export function createDefaultSettings(): Settings {
  return {
    breakPreset: BreakPreset.TwentyTwentyTwenty,
    customWorkDurationMinutes: 20,
    customBreakDurationSeconds: 20,
    smartPauseEnabled: true,
    launchAtLogin: false,
  };
}

/**
 * Get effective work duration in minutes based on preset or custom
 */
export function getEffectiveWorkDurationMinutes(settings: Settings): number {
  if (settings.breakPreset === BreakPreset.Custom) {
    return settings.customWorkDurationMinutes;
  }
  return getPresetWorkDurationMinutes(settings.breakPreset);
}

/**
 * Get effective break duration in seconds based on preset or custom
 */
export function getEffectiveBreakDurationSeconds(settings: Settings): number {
  if (settings.breakPreset === BreakPreset.Custom) {
    return settings.customBreakDurationSeconds;
  }
  return getPresetBreakDurationSeconds(settings.breakPreset);
}

/**
 * Get CLI-friendly description of settings
 */
export function getSettingsCliDescription(settings: Settings): string {
  return `Preset: ${getPresetDisplayName(settings.breakPreset)}
Work Duration: ${getEffectiveWorkDurationMinutes(settings)} minutes
Break Duration: ${getEffectiveBreakDurationSeconds(settings)} seconds
Smart Pause: ${settings.smartPauseEnabled ? 'enabled' : 'disabled'}
Launch at Login: ${settings.launchAtLogin ? 'enabled' : 'disabled'}`;
}

/**
 * Storage keys for settings
 */
const SETTINGS_KEYS = {
  breakPreset: 'breakPreset',
  customWorkDuration: 'customWorkDuration',
  customBreakDuration: 'customBreakDuration',
  smartPauseEnabled: 'smartPauseEnabled',
  launchAtLogin: 'launchAtLogin',
} as const;

/**
 * Manager for persisting and loading settings
 */
export class SettingsManager {
  private storage: SettingsStorage;

  constructor(storage: SettingsStorage) {
    this.storage = storage;
  }

  /**
   * Load settings from storage
   */
  load(): Settings {
    const presetRaw = this.storage.get<string>(SETTINGS_KEYS.breakPreset);
    const preset = (presetRaw as BreakPreset) ?? BreakPreset.TwentyTwentyTwenty;

    const customWork =
      this.storage.get<number>(SETTINGS_KEYS.customWorkDuration) ?? 20;
    const customBreak =
      this.storage.get<number>(SETTINGS_KEYS.customBreakDuration) ?? 20;
    const smartPause =
      this.storage.get<boolean>(SETTINGS_KEYS.smartPauseEnabled) ?? true;
    const launchAtLogin =
      this.storage.get<boolean>(SETTINGS_KEYS.launchAtLogin) ?? false;

    return {
      breakPreset: preset,
      customWorkDurationMinutes: customWork,
      customBreakDurationSeconds: customBreak,
      smartPauseEnabled: smartPause,
      launchAtLogin: launchAtLogin,
    };
  }

  /**
   * Save settings to storage
   */
  save(settings: Settings): void {
    this.storage.set(SETTINGS_KEYS.breakPreset, settings.breakPreset);
    this.storage.set(
      SETTINGS_KEYS.customWorkDuration,
      settings.customWorkDurationMinutes
    );
    this.storage.set(
      SETTINGS_KEYS.customBreakDuration,
      settings.customBreakDurationSeconds
    );
    this.storage.set(SETTINGS_KEYS.smartPauseEnabled, settings.smartPauseEnabled);
    this.storage.set(SETTINGS_KEYS.launchAtLogin, settings.launchAtLogin);
  }

  /**
   * Update a single setting field
   */
  updatePreset(preset: BreakPreset): void {
    const settings = this.load();
    settings.breakPreset = preset;
    this.save(settings);
  }

  updateCustomWorkDuration(minutes: number): void {
    const settings = this.load();
    settings.customWorkDurationMinutes = minutes;
    this.save(settings);
  }

  updateCustomBreakDuration(seconds: number): void {
    const settings = this.load();
    settings.customBreakDurationSeconds = seconds;
    this.save(settings);
  }

  updateSmartPauseEnabled(enabled: boolean): void {
    const settings = this.load();
    settings.smartPauseEnabled = enabled;
    this.save(settings);
  }

  updateLaunchAtLogin(enabled: boolean): void {
    const settings = this.load();
    settings.launchAtLogin = enabled;
    this.save(settings);
  }
}
