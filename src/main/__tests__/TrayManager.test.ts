import { TrayManager, TrayCallbacks } from '../TrayManager';
import { TimerState, TimerPhase, createTimerState } from '../../core';

// Store original platform
const originalPlatform = process.platform;

// Mock Electron modules
jest.mock('electron', () => ({
  Tray: jest.fn().mockImplementation(() => ({
    setToolTip: jest.fn(),
    setTitle: jest.fn(),
    setContextMenu: jest.fn(),
    destroy: jest.fn(),
  })),
  Menu: {
    buildFromTemplate: jest.fn().mockReturnValue({}),
  },
  nativeImage: {
    createFromPath: jest.fn().mockReturnValue({ isEmpty: () => false }),
    createEmpty: jest.fn().mockReturnValue({ isEmpty: () => true }),
  },
  app: {},
}));

describe('TrayManager', () => {
  let trayManager: TrayManager;
  let callbacks: TrayCallbacks;
  let mockTray: {
    setToolTip: jest.Mock;
    setTitle: jest.Mock;
    setContextMenu: jest.Mock;
    destroy: jest.Mock;
  };

  beforeEach(() => {
    jest.clearAllMocks();

    callbacks = {
      onPause: jest.fn(),
      onResume: jest.fn(),
      onTakeBreakNow: jest.fn(),
      onSkipBreak: jest.fn(),
      onOpenSettings: jest.fn(),
      onQuit: jest.fn(),
    };

    trayManager = new TrayManager(callbacks);

    // Get reference to the mock tray instance
    const { Tray } = require('electron');
    mockTray = {
      setToolTip: jest.fn(),
      setTitle: jest.fn(),
      setContextMenu: jest.fn(),
      destroy: jest.fn(),
    };
    (Tray as jest.Mock).mockImplementation(() => mockTray);
  });

  describe('init', () => {
    it('should create a tray instance', () => {
      trayManager.init();
      expect(trayManager.getTray()).toBe(mockTray);
    });

    it('should set tooltip on tray', () => {
      trayManager.init();
      expect(mockTray.setToolTip).toHaveBeenCalledWith(
        'LookAwry - Eye strain break reminders'
      );
    });

    it('should set initial context menu', () => {
      const { Menu } = require('electron');
      trayManager.init();
      expect(Menu.buildFromTemplate).toHaveBeenCalled();
      expect(mockTray.setContextMenu).toHaveBeenCalled();
    });
  });

  describe('updateState', () => {
    beforeEach(() => {
      trayManager.init();
    });

    it('should update tray title for working phase', () => {
      const state = createTimerState({
        phase: TimerPhase.Working,
        remainingSeconds: 1200, // 20:00
      });

      trayManager.updateState(state);

      expect(mockTray.setTitle).toHaveBeenCalledWith('20:00');
    });

    it('should update tray title for pre-break phase', () => {
      const state = createTimerState({
        phase: TimerPhase.PreBreakNotification,
        remainingSeconds: 30, // 00:30
      });

      trayManager.updateState(state);

      expect(mockTray.setTitle).toHaveBeenCalledWith('00:30');
    });

    it('should update tray title with emoji for break phase', () => {
      const state = createTimerState({
        phase: TimerPhase.InBreak,
        remainingSeconds: 15,
      });

      trayManager.updateState(state);

      expect(mockTray.setTitle).toHaveBeenCalledWith('🔴 00:15');
    });

    it('should update tray title with pause symbol for paused phase', () => {
      const state = createTimerState({
        phase: TimerPhase.Paused,
        isPaused: true,
        remainingSeconds: 600,
      });

      trayManager.updateState(state);

      expect(mockTray.setTitle).toHaveBeenCalledWith('⏸');
    });

    it('should update context menu on state change', () => {
      const { Menu } = require('electron');
      const initialCallCount = (Menu.buildFromTemplate as jest.Mock).mock.calls.length;

      const state = createTimerState({
        phase: TimerPhase.Working,
        remainingSeconds: 1200,
      });

      trayManager.updateState(state);

      expect((Menu.buildFromTemplate as jest.Mock).mock.calls.length).toBeGreaterThan(
        initialCallCount
      );
    });
  });

  describe('destroy', () => {
    it('should destroy the tray', () => {
      trayManager.init();
      trayManager.destroy();

      expect(mockTray.destroy).toHaveBeenCalled();
      expect(trayManager.getTray()).toBeNull();
    });

    it('should handle destroy when tray is null', () => {
      // Don't init, tray is null
      expect(() => trayManager.destroy()).not.toThrow();
    });
  });

  describe('time formatting', () => {
    beforeEach(() => {
      trayManager.init();
    });

    it('should format single digit minutes and seconds with leading zeros', () => {
      const state = createTimerState({
        phase: TimerPhase.Working,
        remainingSeconds: 65, // 1:05
      });

      trayManager.updateState(state);

      expect(mockTray.setTitle).toHaveBeenCalledWith('01:05');
    });

    it('should format zero seconds correctly', () => {
      const state = createTimerState({
        phase: TimerPhase.Working,
        remainingSeconds: 60, // 1:00
      });

      trayManager.updateState(state);

      expect(mockTray.setTitle).toHaveBeenCalledWith('01:00');
    });

    it('should format large time values correctly', () => {
      const state = createTimerState({
        phase: TimerPhase.Working,
        remainingSeconds: 3599, // 59:59
      });

      trayManager.updateState(state);

      expect(mockTray.setTitle).toHaveBeenCalledWith('59:59');
    });
  });

  describe('icon loading', () => {
    afterEach(() => {
      // Restore original platform
      Object.defineProperty(process, 'platform', {
        value: originalPlatform,
      });
    });

    it('should use template icon path on macOS', () => {
      Object.defineProperty(process, 'platform', {
        value: 'darwin',
      });

      const { nativeImage } = require('electron');
      (nativeImage.createFromPath as jest.Mock).mockClear();
      (nativeImage.createFromPath as jest.Mock).mockReturnValue({ isEmpty: () => false });

      const manager = new TrayManager(callbacks);
      manager.init();

      // Should try to load the template icon for macOS (one of the paths should contain it)
      const calls = (nativeImage.createFromPath as jest.Mock).mock.calls;
      const hasTemplateIcon = calls.some((call: string[]) =>
        call[0].includes('tray-iconTemplate.png')
      );
      expect(hasTemplateIcon).toBe(true);
    });

    it('should use colored icon path on Windows/Linux', () => {
      Object.defineProperty(process, 'platform', {
        value: 'win32',
      });

      const { nativeImage } = require('electron');
      (nativeImage.createFromPath as jest.Mock).mockClear();
      (nativeImage.createFromPath as jest.Mock).mockReturnValue({ isEmpty: () => false });

      const manager = new TrayManager(callbacks);
      manager.init();

      // Should try to load the colored icon for Windows (not template)
      const calls = (nativeImage.createFromPath as jest.Mock).mock.calls;
      const hasTrayIcon = calls.some(
        (call: string[]) => call[0].includes('tray-icon.png') && !call[0].includes('Template')
      );
      expect(hasTrayIcon).toBe(true);
    });

    it('should fallback to empty icon when icon file does not exist', () => {
      const { nativeImage } = require('electron');
      // Return empty image from all paths
      (nativeImage.createFromPath as jest.Mock).mockReturnValue({ isEmpty: () => true });

      const manager = new TrayManager(callbacks);
      manager.init();

      expect(nativeImage.createEmpty).toHaveBeenCalled();
    });

    it('should fallback to empty icon when createFromPath throws', () => {
      const { nativeImage } = require('electron');
      (nativeImage.createFromPath as jest.Mock).mockImplementation(() => {
        throw new Error('File not found');
      });

      const manager = new TrayManager(callbacks);
      manager.init();

      expect(nativeImage.createEmpty).toHaveBeenCalled();
    });
  });
});
