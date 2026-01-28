import { ElectronStorage } from '../ElectronStorage';

// Mock electron-store
const mockStoreInstance = {
  get: jest.fn(),
  set: jest.fn(),
  delete: jest.fn(),
  clear: jest.fn(),
  path: '/mock/path/to/settings.json',
};

jest.mock('electron-store', () => {
  return jest.fn().mockImplementation(() => mockStoreInstance);
});

describe('ElectronStorage', () => {
  let storage: ElectronStorage;

  beforeEach(() => {
    jest.clearAllMocks();
    storage = new ElectronStorage();
  });

  describe('constructor', () => {
    it('should create store with name "settings"', () => {
      const Store = require('electron-store');
      expect(Store).toHaveBeenCalledWith({ name: 'settings' });
    });
  });

  describe('get', () => {
    it('should retrieve value from store', () => {
      mockStoreInstance.get.mockReturnValue('test-value');

      const result = storage.get<string>('testKey');

      expect(mockStoreInstance.get).toHaveBeenCalledWith('testKey');
      expect(result).toBe('test-value');
    });

    it('should return undefined for missing key', () => {
      mockStoreInstance.get.mockReturnValue(undefined);

      const result = storage.get<string>('missingKey');

      expect(result).toBeUndefined();
    });

    it('should handle complex objects', () => {
      const complexObject = {
        nested: { value: 123 },
        array: [1, 2, 3],
      };
      mockStoreInstance.get.mockReturnValue(complexObject);

      const result = storage.get<typeof complexObject>('complexKey');

      expect(result).toEqual(complexObject);
    });
  });

  describe('set', () => {
    it('should store value in store', () => {
      storage.set('testKey', 'test-value');

      expect(mockStoreInstance.set).toHaveBeenCalledWith('testKey', 'test-value');
    });

    it('should handle complex objects', () => {
      const complexObject = {
        nested: { value: 123 },
        array: [1, 2, 3],
      };

      storage.set('complexKey', complexObject);

      expect(mockStoreInstance.set).toHaveBeenCalledWith('complexKey', complexObject);
    });

    it('should handle boolean values', () => {
      storage.set('boolKey', true);

      expect(mockStoreInstance.set).toHaveBeenCalledWith('boolKey', true);
    });

    it('should handle number values', () => {
      storage.set('numKey', 42);

      expect(mockStoreInstance.set).toHaveBeenCalledWith('numKey', 42);
    });
  });

  describe('delete', () => {
    it('should remove key from store', () => {
      storage.delete('testKey');

      expect(mockStoreInstance.delete).toHaveBeenCalledWith('testKey');
    });
  });

  describe('clear', () => {
    it('should clear all stored values', () => {
      storage.clear();

      expect(mockStoreInstance.clear).toHaveBeenCalled();
    });
  });

  describe('getPath', () => {
    it('should return store file path', () => {
      const path = storage.getPath();

      expect(path).toBe('/mock/path/to/settings.json');
    });
  });

  describe('implements SettingsStorage interface', () => {
    it('should work with SettingsManager', () => {
      // Verify the storage can be used with SettingsManager
      mockStoreInstance.get
        .mockReturnValueOnce('20-20-20') // breakPreset
        .mockReturnValueOnce(20) // customWorkDuration
        .mockReturnValueOnce(20) // customBreakDuration
        .mockReturnValueOnce(true) // smartPauseEnabled
        .mockReturnValueOnce(false); // launchAtLogin

      // Simulate SettingsManager.load() pattern
      const preset = storage.get<string>('breakPreset');
      const customWork = storage.get<number>('customWorkDuration');
      const customBreak = storage.get<number>('customBreakDuration');
      const smartPause = storage.get<boolean>('smartPauseEnabled');
      const launchAtLogin = storage.get<boolean>('launchAtLogin');

      expect(preset).toBe('20-20-20');
      expect(customWork).toBe(20);
      expect(customBreak).toBe(20);
      expect(smartPause).toBe(true);
      expect(launchAtLogin).toBe(false);
    });
  });
});
