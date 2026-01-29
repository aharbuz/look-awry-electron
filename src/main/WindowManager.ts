import { BrowserWindow, screen, Display } from 'electron';
import path from 'node:path';

/**
 * Window type identifiers
 */
export enum WindowType {
  Settings = 'settings',
  BreakOverlay = 'breakOverlay',
  PreBreakNotification = 'preBreakNotification',
}

/**
 * Options for creating windows
 */
export interface WindowOptions {
  devTools?: boolean;
}

/**
 * Manages creation and lifecycle of application windows.
 * All windows are created with data-testid support for Playwright.
 */
export class WindowManager {
  private settingsWindow: BrowserWindow | null = null;
  private breakOverlayWindows: Map<number, BrowserWindow> = new Map();
  private preBreakWindow: BrowserWindow | null = null;
  private preloadPath: string;
  private options: WindowOptions;

  constructor(preloadPath: string, options: WindowOptions = {}) {
    this.preloadPath = preloadPath;
    this.options = options;
  }

  // MARK: - Settings Window

  /**
   * Show or create the settings window
   */
  showSettingsWindow(): BrowserWindow {
    if (this.settingsWindow && !this.settingsWindow.isDestroyed()) {
      this.settingsWindow.show();
      this.settingsWindow.focus();
      return this.settingsWindow;
    }

    this.settingsWindow = new BrowserWindow({
      width: 480,
      height: 520,
      title: 'LookAwry Settings',
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      show: false,
      webPreferences: {
        preload: this.preloadPath,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    this.settingsWindow.once('ready-to-show', () => {
      this.settingsWindow?.show();
    });

    this.settingsWindow.on('closed', () => {
      this.settingsWindow = null;
    });

    this.loadWindowContent(this.settingsWindow, 'settings');

    if (this.options.devTools) {
      this.settingsWindow.webContents.openDevTools({ mode: 'detach' });
    }

    return this.settingsWindow;
  }

  /**
   * Close the settings window
   */
  closeSettingsWindow(): void {
    if (this.settingsWindow && !this.settingsWindow.isDestroyed()) {
      this.settingsWindow.close();
    }
    this.settingsWindow = null;
  }

  /**
   * Check if settings window is open
   */
  isSettingsWindowOpen(): boolean {
    return this.settingsWindow !== null && !this.settingsWindow.isDestroyed();
  }

  // MARK: - Break Overlay Windows

  /**
   * Show break overlay on all displays
   */
  showBreakOverlay(): BrowserWindow[] {
    const displays = screen.getAllDisplays();
    const windows: BrowserWindow[] = [];

    for (const display of displays) {
      const window = this.createBreakOverlayWindow(display);
      this.breakOverlayWindows.set(display.id, window);
      windows.push(window);
    }

    return windows;
  }

  /**
   * Close all break overlay windows
   */
  closeBreakOverlay(): void {
    for (const [displayId, window] of this.breakOverlayWindows) {
      if (!window.isDestroyed()) {
        // Use destroy() because windows have closable: false
        window.destroy();
      }
    }
    this.breakOverlayWindows.clear();
  }

  /**
   * Check if break overlay is showing
   */
  isBreakOverlayShowing(): boolean {
    return this.breakOverlayWindows.size > 0;
  }

  private createBreakOverlayWindow(display: Display): BrowserWindow {
    const { x, y, width, height } = display.bounds;

    const overlayWindow = new BrowserWindow({
      x,
      y,
      width,
      height,
      frame: false,
      transparent: true,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      closable: false, // User must use button to close
      focusable: true,
      fullscreen: false,
      simpleFullscreen: true, // Avoids macOS Mission Control animation
      show: false,
      webPreferences: {
        preload: this.preloadPath,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    // Prevent closing via keyboard shortcuts
    overlayWindow.setMenu(null);

    overlayWindow.once('ready-to-show', () => {
      overlayWindow.show();
    });

    this.loadWindowContent(overlayWindow, 'overlay');

    if (this.options.devTools) {
      overlayWindow.webContents.openDevTools({ mode: 'detach' });
    }

    return overlayWindow;
  }

  // MARK: - Pre-Break Notification Window

  /**
   * Show pre-break notification
   */
  showPreBreakNotification(): BrowserWindow {
    if (this.preBreakWindow && !this.preBreakWindow.isDestroyed()) {
      this.preBreakWindow.show();
      return this.preBreakWindow;
    }

    // Position in top-right corner of primary display
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width: screenWidth } = primaryDisplay.workAreaSize;

    const windowWidth = 320;
    const windowHeight = 150;
    const margin = 20;

    this.preBreakWindow = new BrowserWindow({
      width: windowWidth,
      height: windowHeight,
      x: screenWidth - windowWidth - margin,
      y: margin,
      frame: false,
      transparent: true,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      focusable: false, // Don't steal focus
      show: false,
      webPreferences: {
        preload: this.preloadPath,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    this.preBreakWindow.once('ready-to-show', () => {
      this.preBreakWindow?.showInactive();
    });

    this.preBreakWindow.on('closed', () => {
      this.preBreakWindow = null;
    });

    this.loadWindowContent(this.preBreakWindow, 'prebreak');

    return this.preBreakWindow;
  }

  /**
   * Close pre-break notification
   */
  closePreBreakNotification(): void {
    if (this.preBreakWindow && !this.preBreakWindow.isDestroyed()) {
      this.preBreakWindow.close();
    }
    this.preBreakWindow = null;
  }

  // MARK: - Utility Methods

  /**
   * Close all windows
   */
  closeAll(): void {
    this.closeSettingsWindow();
    this.closeBreakOverlay();
    this.closePreBreakNotification();
  }

  /**
   * Get window by type (for testing)
   */
  getWindow(type: WindowType): BrowserWindow | BrowserWindow[] | null {
    switch (type) {
      case WindowType.Settings:
        return this.settingsWindow;
      case WindowType.BreakOverlay:
        return Array.from(this.breakOverlayWindows.values());
      case WindowType.PreBreakNotification:
        return this.preBreakWindow;
    }
  }

  // MARK: - Private Methods

  private loadWindowContent(window: BrowserWindow, route: string): void {
    // In development, use Vite dev server
    // In production, load from built files
    if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
      window.loadURL(`${MAIN_WINDOW_VITE_DEV_SERVER_URL}#/${route}`);
    } else {
      window.loadFile(
        path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
        { hash: `/${route}` }
      );
    }
  }
}

// Vite plugin injects these globals
declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string | undefined;
declare const MAIN_WINDOW_VITE_NAME: string;
