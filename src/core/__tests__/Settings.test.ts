import {
  InMemoryStorage,
  Settings,
  createDefaultSettings,
  getEffectiveWorkDurationMinutes,
  getEffectiveBreakDurationSeconds,
  getSettingsCliDescription,
  SettingsManager,
} from '../Settings';
import { BreakPreset } from '../BreakPreset';

describe('InMemoryStorage', () => {
  let storage: InMemoryStorage;

  beforeEach(() => {
    storage = new InMemoryStorage();
  });

  describe('get', () => {
    it('returns undefined for non-existent key', () => {
      expect(storage.get('nonexistent')).toBeUndefined();
    });

    it('returns stored value', () => {
      storage.set('key', 'value');
      expect(storage.get('key')).toBe('value');
    });

    it('returns correct type for numbers', () => {
      storage.set('num', 42);
      expect(storage.get<number>('num')).toBe(42);
    });

    it('returns correct type for booleans', () => {
      storage.set('bool', true);
      expect(storage.get<boolean>('bool')).toBe(true);
    });
  });

  describe('set', () => {
    it('stores string values', () => {
      storage.set('key', 'value');
      expect(storage.get('key')).toBe('value');
    });

    it('stores number values', () => {
      storage.set('key', 123);
      expect(storage.get('key')).toBe(123);
    });

    it('stores boolean values', () => {
      storage.set('key', false);
      expect(storage.get('key')).toBe(false);
    });

    it('overwrites existing values', () => {
      storage.set('key', 'old');
      storage.set('key', 'new');
      expect(storage.get('key')).toBe('new');
    });
  });

  describe('delete', () => {
    it('removes stored value', () => {
      storage.set('key', 'value');
      storage.delete('key');
      expect(storage.get('key')).toBeUndefined();
    });

    it('handles delete of non-existent key', () => {
      expect(() => storage.delete('nonexistent')).not.toThrow();
    });
  });
});

describe('createDefaultSettings', () => {
  it('creates settings with default values', () => {
    const settings = createDefaultSettings();

    expect(settings.breakPreset).toBe(BreakPreset.TwentyTwentyTwenty);
    expect(settings.customWorkDurationMinutes).toBe(20);
    expect(settings.customBreakDurationSeconds).toBe(20);
    expect(settings.smartPauseEnabled).toBe(true);
    expect(settings.launchAtLogin).toBe(false);
  });
});

describe('getEffectiveWorkDurationMinutes', () => {
  it('returns preset value for 20-20-20', () => {
    const settings = createDefaultSettings();
    settings.breakPreset = BreakPreset.TwentyTwentyTwenty;
    settings.customWorkDurationMinutes = 99; // Should be ignored

    expect(getEffectiveWorkDurationMinutes(settings)).toBe(20);
  });

  it('returns preset value for Pomodoro', () => {
    const settings = createDefaultSettings();
    settings.breakPreset = BreakPreset.Pomodoro;
    settings.customWorkDurationMinutes = 99;

    expect(getEffectiveWorkDurationMinutes(settings)).toBe(25);
  });

  it('returns custom value for Custom preset', () => {
    const settings = createDefaultSettings();
    settings.breakPreset = BreakPreset.Custom;
    settings.customWorkDurationMinutes = 45;

    expect(getEffectiveWorkDurationMinutes(settings)).toBe(45);
  });
});

describe('getEffectiveBreakDurationSeconds', () => {
  it('returns preset value for 20-20-20', () => {
    const settings = createDefaultSettings();
    settings.breakPreset = BreakPreset.TwentyTwentyTwenty;
    settings.customBreakDurationSeconds = 999;

    expect(getEffectiveBreakDurationSeconds(settings)).toBe(20);
  });

  it('returns preset value for Pomodoro', () => {
    const settings = createDefaultSettings();
    settings.breakPreset = BreakPreset.Pomodoro;
    settings.customBreakDurationSeconds = 999;

    expect(getEffectiveBreakDurationSeconds(settings)).toBe(300);
  });

  it('returns custom value for Custom preset', () => {
    const settings = createDefaultSettings();
    settings.breakPreset = BreakPreset.Custom;
    settings.customBreakDurationSeconds = 120;

    expect(getEffectiveBreakDurationSeconds(settings)).toBe(120);
  });
});

describe('getSettingsCliDescription', () => {
  it('includes all relevant info for 20-20-20', () => {
    const settings = createDefaultSettings();
    const desc = getSettingsCliDescription(settings);

    expect(desc).toContain('20-20-20 Rule');
    expect(desc).toContain('20 minutes');
    expect(desc).toContain('20 seconds');
    expect(desc).toContain('Smart Pause: enabled');
    expect(desc).toContain('Launch at Login: disabled');
  });

  it('includes all relevant info for Pomodoro', () => {
    const settings: Settings = {
      breakPreset: BreakPreset.Pomodoro,
      customWorkDurationMinutes: 20,
      customBreakDurationSeconds: 20,
      smartPauseEnabled: false,
      launchAtLogin: true,
    };
    const desc = getSettingsCliDescription(settings);

    expect(desc).toContain('Pomodoro');
    expect(desc).toContain('25 minutes');
    expect(desc).toContain('300 seconds');
    expect(desc).toContain('Smart Pause: disabled');
    expect(desc).toContain('Launch at Login: enabled');
  });

  it('shows custom values when Custom preset selected', () => {
    const settings: Settings = {
      breakPreset: BreakPreset.Custom,
      customWorkDurationMinutes: 45,
      customBreakDurationSeconds: 120,
      smartPauseEnabled: true,
      launchAtLogin: false,
    };
    const desc = getSettingsCliDescription(settings);

    expect(desc).toContain('Custom');
    expect(desc).toContain('45 minutes');
    expect(desc).toContain('120 seconds');
  });
});

describe('SettingsManager', () => {
  let storage: InMemoryStorage;
  let manager: SettingsManager;

  beforeEach(() => {
    storage = new InMemoryStorage();
    manager = new SettingsManager(storage);
  });

  describe('load', () => {
    it('returns defaults when storage is empty', () => {
      const settings = manager.load();

      expect(settings.breakPreset).toBe(BreakPreset.TwentyTwentyTwenty);
      expect(settings.customWorkDurationMinutes).toBe(20);
      expect(settings.customBreakDurationSeconds).toBe(20);
      expect(settings.smartPauseEnabled).toBe(true);
      expect(settings.launchAtLogin).toBe(false);
    });

    it('loads stored values', () => {
      storage.set('breakPreset', BreakPreset.Pomodoro);
      storage.set('customWorkDuration', 45);
      storage.set('customBreakDuration', 120);
      storage.set('smartPauseEnabled', false);
      storage.set('launchAtLogin', true);

      const settings = manager.load();

      expect(settings.breakPreset).toBe(BreakPreset.Pomodoro);
      expect(settings.customWorkDurationMinutes).toBe(45);
      expect(settings.customBreakDurationSeconds).toBe(120);
      expect(settings.smartPauseEnabled).toBe(false);
      expect(settings.launchAtLogin).toBe(true);
    });
  });

  describe('save', () => {
    it('stores all settings values', () => {
      const settings: Settings = {
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 30,
        customBreakDurationSeconds: 60,
        smartPauseEnabled: false,
        launchAtLogin: true,
      };

      manager.save(settings);

      expect(storage.get('breakPreset')).toBe(BreakPreset.Custom);
      expect(storage.get('customWorkDuration')).toBe(30);
      expect(storage.get('customBreakDuration')).toBe(60);
      expect(storage.get('smartPauseEnabled')).toBe(false);
      expect(storage.get('launchAtLogin')).toBe(true);
    });

    it('overwrites previous values', () => {
      const settings1: Settings = {
        breakPreset: BreakPreset.Pomodoro,
        customWorkDurationMinutes: 25,
        customBreakDurationSeconds: 300,
        smartPauseEnabled: true,
        launchAtLogin: false,
      };
      const settings2: Settings = {
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 45,
        customBreakDurationSeconds: 90,
        smartPauseEnabled: false,
        launchAtLogin: true,
      };

      manager.save(settings1);
      manager.save(settings2);

      const loaded = manager.load();
      expect(loaded).toEqual(settings2);
    });
  });

  describe('updatePreset', () => {
    it('updates only preset', () => {
      const original: Settings = {
        breakPreset: BreakPreset.TwentyTwentyTwenty,
        customWorkDurationMinutes: 30,
        customBreakDurationSeconds: 60,
        smartPauseEnabled: true,
        launchAtLogin: true,
      };
      manager.save(original);

      manager.updatePreset(BreakPreset.Pomodoro);

      const loaded = manager.load();
      expect(loaded.breakPreset).toBe(BreakPreset.Pomodoro);
      expect(loaded.customWorkDurationMinutes).toBe(30);
      expect(loaded.customBreakDurationSeconds).toBe(60);
      expect(loaded.smartPauseEnabled).toBe(true);
      expect(loaded.launchAtLogin).toBe(true);
    });
  });

  describe('updateCustomWorkDuration', () => {
    it('updates only custom work duration', () => {
      manager.updateCustomWorkDuration(45);

      const loaded = manager.load();
      expect(loaded.customWorkDurationMinutes).toBe(45);
      expect(loaded.breakPreset).toBe(BreakPreset.TwentyTwentyTwenty);
    });
  });

  describe('updateCustomBreakDuration', () => {
    it('updates only custom break duration', () => {
      manager.updateCustomBreakDuration(120);

      const loaded = manager.load();
      expect(loaded.customBreakDurationSeconds).toBe(120);
    });
  });

  describe('updateSmartPauseEnabled', () => {
    it('updates smart pause setting', () => {
      manager.updateSmartPauseEnabled(false);

      const loaded = manager.load();
      expect(loaded.smartPauseEnabled).toBe(false);
    });
  });

  describe('updateLaunchAtLogin', () => {
    it('updates launch at login setting', () => {
      manager.updateLaunchAtLogin(true);

      const loaded = manager.load();
      expect(loaded.launchAtLogin).toBe(true);
    });
  });
});
