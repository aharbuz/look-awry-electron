import { WindowManager, WindowType } from '../WindowManager';

// Declare Vite globals before importing WindowManager
(global as any).MAIN_WINDOW_VITE_DEV_SERVER_URL = 'http://localhost:5173';
(global as any).MAIN_WINDOW_VITE_NAME = 'main_window';

// Mock window instance - will be created fresh in beforeEach
let mockWindowInstance: ReturnType<typeof createMockWindowFn>;

function createMockWindowFn() {
  return {
    show: jest.fn(),
    showInactive: jest.fn(),
    focus: jest.fn(),
    close: jest.fn(),
    destroy: jest.fn(),
    isDestroyed: jest.fn().mockReturnValue(false),
    once: jest.fn((event: string, callback: () => void) => {
      if (event === 'ready-to-show') {
        setTimeout(callback, 0);
      }
    }),
    on: jest.fn(),
    webContents: {
      openDevTools: jest.fn(),
    },
    loadURL: jest.fn(),
    loadFile: jest.fn(),
    setMenu: jest.fn(),
  };
}

// Mock Electron modules
jest.mock('electron', () => ({
  BrowserWindow: jest.fn().mockImplementation(() => mockWindowInstance),
  screen: {
    getAllDisplays: jest.fn().mockReturnValue([
      { id: 1, bounds: { x: 0, y: 0, width: 1920, height: 1080 } },
      { id: 2, bounds: { x: 1920, y: 0, width: 1920, height: 1080 } },
    ]),
    getPrimaryDisplay: jest.fn().mockReturnValue({
      workAreaSize: { width: 1920, height: 1080 },
    }),
  },
}));

describe('WindowManager', () => {
  let windowManager: WindowManager;

  beforeEach(() => {
    jest.clearAllMocks();

    // Create fresh mock for each test
    mockWindowInstance = createMockWindowFn();
    const { BrowserWindow } = require('electron');
    (BrowserWindow as jest.Mock).mockImplementation(() => mockWindowInstance);

    windowManager = new WindowManager('/path/to/preload.js', { devTools: false });
  });

  describe('showSettingsWindow', () => {
    it('should create a new settings window', () => {
      const { BrowserWindow } = require('electron');

      windowManager.showSettingsWindow();

      expect(BrowserWindow).toHaveBeenCalled();
      const config = (BrowserWindow as jest.Mock).mock.calls[0][0];
      expect(config.width).toBe(480);
      expect(config.height).toBe(520);
      expect(config.title).toBe('LookAwry Settings');
      expect(config.resizable).toBe(false);
    });

    it('should configure security options correctly', () => {
      const { BrowserWindow } = require('electron');

      windowManager.showSettingsWindow();

      const config = (BrowserWindow as jest.Mock).mock.calls[0][0];
      expect(config.webPreferences.contextIsolation).toBe(true);
      expect(config.webPreferences.nodeIntegration).toBe(false);
      expect(config.webPreferences.sandbox).toBe(true);
    });

    it('should reuse existing window if not destroyed', () => {
      const { BrowserWindow } = require('electron');

      windowManager.showSettingsWindow();
      windowManager.showSettingsWindow();

      // Should only create one window
      expect(BrowserWindow).toHaveBeenCalledTimes(1);
      expect(mockWindowInstance.show).toHaveBeenCalledTimes(1);
      expect(mockWindowInstance.focus).toHaveBeenCalledTimes(1);
    });

    it('should create new window if previous was destroyed', () => {
      const { BrowserWindow } = require('electron');

      windowManager.showSettingsWindow();
      mockWindowInstance.isDestroyed.mockReturnValue(true);
      windowManager.showSettingsWindow();

      expect(BrowserWindow).toHaveBeenCalledTimes(2);
    });

    it('should load correct URL in dev mode', () => {
      windowManager.showSettingsWindow();

      expect(mockWindowInstance.loadURL).toHaveBeenCalledWith(
        'http://localhost:5173#/settings'
      );
    });
  });

  describe('closeSettingsWindow', () => {
    it('should close the settings window', () => {
      windowManager.showSettingsWindow();
      windowManager.closeSettingsWindow();

      expect(mockWindowInstance.close).toHaveBeenCalled();
    });

    it('should handle close when no window exists', () => {
      expect(() => windowManager.closeSettingsWindow()).not.toThrow();
    });
  });

  describe('isSettingsWindowOpen', () => {
    it('should return false when no window exists', () => {
      expect(windowManager.isSettingsWindowOpen()).toBe(false);
    });

    it('should return true when window is open', () => {
      windowManager.showSettingsWindow();
      expect(windowManager.isSettingsWindowOpen()).toBe(true);
    });

    it('should return false when window is destroyed', () => {
      windowManager.showSettingsWindow();
      mockWindowInstance.isDestroyed.mockReturnValue(true);
      expect(windowManager.isSettingsWindowOpen()).toBe(false);
    });
  });

  describe('showBreakOverlay', () => {
    it('should create overlay window for each display', () => {
      const { BrowserWindow, screen } = require('electron');

      const windows = windowManager.showBreakOverlay();

      expect(windows.length).toBe(2); // Two displays
      expect(BrowserWindow).toHaveBeenCalledTimes(2);
    });

    it('should configure overlay as fullscreen and always on top', () => {
      const { BrowserWindow } = require('electron');

      windowManager.showBreakOverlay();

      const config = (BrowserWindow as jest.Mock).mock.calls[0][0];
      expect(config.fullscreen).toBe(false);
      expect(config.simpleFullscreen).toBe(true);
      expect(config.alwaysOnTop).toBe(true);
      expect(config.frame).toBe(false);
      expect(config.transparent).toBe(true);
    });

    it('should position overlay on correct display bounds', () => {
      const { BrowserWindow } = require('electron');

      windowManager.showBreakOverlay();

      // First display
      const config1 = (BrowserWindow as jest.Mock).mock.calls[0][0];
      expect(config1.x).toBe(0);
      expect(config1.y).toBe(0);
      expect(config1.width).toBe(1920);
      expect(config1.height).toBe(1080);

      // Second display
      const config2 = (BrowserWindow as jest.Mock).mock.calls[1][0];
      expect(config2.x).toBe(1920);
      expect(config2.y).toBe(0);
    });
  });

  describe('closeBreakOverlay', () => {
    it('should destroy all overlay windows', () => {
      const windows = windowManager.showBreakOverlay();

      windowManager.closeBreakOverlay();

      // Uses destroy() instead of close() because overlay windows have closable: false
      expect(mockWindowInstance.destroy).toHaveBeenCalled();
    });

    it('should handle close when no overlays exist', () => {
      expect(() => windowManager.closeBreakOverlay()).not.toThrow();
    });
  });

  describe('isBreakOverlayShowing', () => {
    it('should return false when no overlay exists', () => {
      expect(windowManager.isBreakOverlayShowing()).toBe(false);
    });

    it('should return true when overlay is showing', () => {
      windowManager.showBreakOverlay();
      expect(windowManager.isBreakOverlayShowing()).toBe(true);
    });

    it('should return false after overlay is closed', () => {
      windowManager.showBreakOverlay();
      windowManager.closeBreakOverlay();
      expect(windowManager.isBreakOverlayShowing()).toBe(false);
    });
  });

  describe('showPreBreakNotification', () => {
    it('should create pre-break notification window', () => {
      const { BrowserWindow } = require('electron');

      windowManager.showPreBreakNotification();

      expect(BrowserWindow).toHaveBeenCalled();
      const config = (BrowserWindow as jest.Mock).mock.calls[0][0];
      expect(config.width).toBe(320);
      expect(config.height).toBe(150);
    });

    it('should position in top-right corner', () => {
      const { BrowserWindow } = require('electron');

      windowManager.showPreBreakNotification();

      const config = (BrowserWindow as jest.Mock).mock.calls[0][0];
      // x = screenWidth - windowWidth - margin = 1920 - 320 - 20 = 1580
      expect(config.x).toBe(1580);
      expect(config.y).toBe(20);
    });

    it('should not steal focus (focusable: false)', () => {
      const { BrowserWindow } = require('electron');

      windowManager.showPreBreakNotification();

      const config = (BrowserWindow as jest.Mock).mock.calls[0][0];
      expect(config.focusable).toBe(false);
    });
  });

  describe('closeAll', () => {
    it('should close all windows', () => {
      windowManager.showSettingsWindow();
      windowManager.showBreakOverlay();
      windowManager.showPreBreakNotification();

      windowManager.closeAll();

      // Multiple close calls expected
      expect(mockWindowInstance.close).toHaveBeenCalled();
    });
  });

  describe('getWindow', () => {
    it('should return settings window', () => {
      windowManager.showSettingsWindow();

      const window = windowManager.getWindow(WindowType.Settings);

      expect(window).toBe(mockWindowInstance);
    });

    it('should return array of break overlay windows', () => {
      windowManager.showBreakOverlay();

      const windows = windowManager.getWindow(WindowType.BreakOverlay);

      expect(Array.isArray(windows)).toBe(true);
    });

    it('should return null for unopened window type', () => {
      expect(windowManager.getWindow(WindowType.Settings)).toBeNull();
    });
  });

  describe('devTools option', () => {
    it('should open devTools when option is enabled', () => {
      const devWindowManager = new WindowManager('/path/to/preload.js', {
        devTools: true,
      });

      devWindowManager.showSettingsWindow();

      expect(mockWindowInstance.webContents.openDevTools).toHaveBeenCalledWith({
        mode: 'detach',
      });
    });

    it('should not open devTools when option is disabled', () => {
      windowManager.showSettingsWindow();

      expect(mockWindowInstance.webContents.openDevTools).not.toHaveBeenCalled();
    });
  });
});
