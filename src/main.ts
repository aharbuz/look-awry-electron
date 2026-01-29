/**
 * LookAwry Electron - Main Process Entry Point
 *
 * Orchestrates the break timer, tray, windows, and IPC communication.
 */

import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';

import {
  BreakTimer,
  SettingsManager,
  Settings,
  TimerPhase,
  BreakTimerEvent,
} from './core';
import {
  TrayManager,
  TrayCallbacks,
  WindowManager,
  ElectronStorage,
  registerIpcHandlers,
  IpcChannels,
} from './main/index';
import { registerTestApi } from './main/testApi';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

// Vite plugin injects these globals
declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string | undefined;
declare const MAIN_WINDOW_VITE_NAME: string;

/**
 * Main application class - orchestrates all components
 */
class LookAwryApp {
  // Public for E2E test access
  timer: BreakTimer;
  windowManager: WindowManager | null = null;

  private settingsManager: SettingsManager;
  private trayManager: TrayManager | null = null;
  private tickInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Initialize settings with persistent storage
    const storage = new ElectronStorage();
    this.settingsManager = new SettingsManager(storage);

    // Load settings and create timer
    const settings = this.settingsManager.load();
    this.timer = new BreakTimer(settings);

    // Set up timer event handler
    this.timer.onEvent(this.handleTimerEvent.bind(this));
  }

  /**
   * Initialize the application after Electron is ready
   */
  async init(): Promise<void> {
    // Create window manager
    const preloadPath = path.join(__dirname, 'preload.js');
    this.windowManager = new WindowManager(preloadPath, {
      devTools: !app.isPackaged,
    });

    // Create tray manager with callbacks
    const trayCallbacks: TrayCallbacks = {
      onPause: () => this.timer.pause(),
      onResume: () => this.timer.resume(),
      onTakeBreakNow: () => this.timer.startBreakNow(),
      onSkipBreak: () => this.timer.skipBreak(),
      onOpenSettings: () => this.windowManager?.showSettingsWindow(),
      onQuit: () => this.quit(),
    };
    this.trayManager = new TrayManager(trayCallbacks);
    this.trayManager.init();

    // Register IPC handlers
    registerIpcHandlers({
      timer: this.timer,
      windowManager: this.windowManager,
      onSettingsChange: this.handleSettingsChange.bind(this),
    });

    // Update tray with initial state
    this.trayManager.updateState(this.timer.state);

    // Register test API (only active in test mode)
    registerTestApi({
      openSettings: () => this.windowManager?.showSettingsWindow(),
      closeSettings: () => this.windowManager?.closeSettingsWindow(),
      openBreakOverlay: () => this.windowManager?.showBreakOverlay(),
      closeBreakOverlay: () => this.windowManager?.closeBreakOverlay(),
      openPreBreakNotification: () => this.windowManager?.showPreBreakNotification(),
      closePreBreakNotification: () => this.windowManager?.closePreBreakNotification(),
      pauseTimer: () => this.timer.pause(),
      resumeTimer: () => this.timer.resume(),
      takeBreakNow: () => this.timer.startBreakNow(),
      skipBreak: () => this.timer.skipBreak(),
      endBreakEarly: () => this.timer.endBreakEarly(),
      getTimerState: () => this.timer.state,
      advanceTimer: (seconds: number) => {
        // Advance timer by simulating ticks
        for (let i = 0; i < seconds; i++) {
          this.timer.tick();
        }
      },
    });

    // Start the tick interval (1 second)
    this.startTicking();
  }

  /**
   * Clean up resources
   */
  destroy(): void {
    this.stopTicking();
    this.trayManager?.destroy();
    this.windowManager?.closeAll();
  }

  /**
   * Quit the application
   */
  quit(): void {
    this.destroy();
    app.quit();
  }

  // MARK: - Private Methods

  private startTicking(): void {
    this.tickInterval = setInterval(() => {
      this.timer.tick();
    }, 1000);
  }

  private stopTicking(): void {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
  }

  private handleTimerEvent(event: BreakTimerEvent): void {
    // Update tray on every tick
    if (event.type === 'tick') {
      this.trayManager?.updateState(event.state);

      // Broadcast state to all renderer windows
      this.broadcastToRenderers(IpcChannels.TIMER_STATE_UPDATE, {
        phase: event.state.phase,
        remainingSeconds: event.state.remainingSeconds,
        isPaused: event.state.isPaused,
        isSmartPaused: event.state.isSmartPaused,
      });
    }

    // Broadcast all events to renderers
    this.broadcastToRenderers(IpcChannels.TIMER_EVENT, event);

    // Handle specific events
    switch (event.type) {
      case 'preBreakWarning':
        this.windowManager?.showPreBreakNotification();
        break;

      case 'breakStarted':
        this.windowManager?.closePreBreakNotification();
        this.windowManager?.showBreakOverlay();
        break;

      case 'breakEnded':
        this.windowManager?.closeBreakOverlay();
        break;

      case 'paused':
      case 'resumed':
        this.trayManager?.updateState(this.timer.state);
        break;
    }
  }

  private handleSettingsChange(partialSettings: Partial<Settings>): void {
    // Load current settings
    const currentSettings = this.settingsManager.load();

    // Merge with new settings
    const newSettings: Settings = {
      ...currentSettings,
      ...partialSettings,
    };

    // Save and update timer
    this.settingsManager.save(newSettings);
    this.timer.updateSettings(newSettings);

    // Handle launch at login
    if (partialSettings.launchAtLogin !== undefined) {
      app.setLoginItemSettings({
        openAtLogin: partialSettings.launchAtLogin,
      });
    }
  }

  private broadcastToRenderers(channel: string, data: unknown): void {
    const windows = BrowserWindow.getAllWindows();
    for (const window of windows) {
      if (!window.isDestroyed()) {
        window.webContents.send(channel, data);
      }
    }
  }
}

// Application instance - exposed globally for E2E tests
let lookAwryApp: LookAwryApp | null = null;

// Expose to global for E2E testing
if (process.env.NODE_ENV === 'test') {
  (global as unknown as { lookAwryApp: LookAwryApp | null }).lookAwryApp = null;
}

// This method will be called when Electron has finished initialization
app.on('ready', async () => {
  lookAwryApp = new LookAwryApp();
  await lookAwryApp.init();

  // Update global reference for E2E tests
  if (process.env.NODE_ENV === 'test') {
    (global as unknown as { lookAwryApp: LookAwryApp }).lookAwryApp = lookAwryApp;
  }
});

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  // On macOS, keep running (menu bar app)
  // On other platforms, this is normal behavior but we're a tray app
  // so we don't quit when windows close
});

app.on('activate', () => {
  // On macOS, re-show settings when dock icon is clicked
  // (if we had a dock icon, which we don't for a menu bar app)
});

app.on('before-quit', () => {
  lookAwryApp?.destroy();
});
