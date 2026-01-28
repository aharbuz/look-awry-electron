import { Tray, Menu, nativeImage, MenuItemConstructorOptions, app } from 'electron';
import path from 'node:path';
import { TimerState, TimerPhase, formatTime } from '../core';

/**
 * Callback types for tray menu actions
 */
export interface TrayCallbacks {
  onPause: () => void;
  onResume: () => void;
  onTakeBreakNow: () => void;
  onSkipBreak: () => void;
  onOpenSettings: () => void;
  onQuit: () => void;
}

/**
 * Manages the system tray icon and menu.
 * Updates tray title with countdown timer.
 */
export class TrayManager {
  private tray: Tray | null = null;
  private callbacks: TrayCallbacks;
  private currentState: TimerState | null = null;

  constructor(callbacks: TrayCallbacks) {
    this.callbacks = callbacks;
  }

  /**
   * Initialize the tray icon
   */
  init(): void {
    // Create a simple template image (16x16 transparent for now)
    // In production, this would be an actual icon file
    const icon = this.createTrayIcon();
    this.tray = new Tray(icon);
    this.tray.setToolTip('LookAwry - Eye strain break reminders');
    this.updateMenu();
  }

  /**
   * Update the tray based on timer state
   */
  updateState(state: TimerState): void {
    this.currentState = state;
    this.updateTitle(state);
    this.updateMenu();
  }

  /**
   * Destroy the tray
   */
  destroy(): void {
    if (this.tray) {
      this.tray.destroy();
      this.tray = null;
    }
  }

  /**
   * Get the tray instance (for testing)
   */
  getTray(): Tray | null {
    return this.tray;
  }

  // MARK: - Private Methods

  private createTrayIcon(): Electron.NativeImage {
    // Create a simple 16x16 icon
    // On macOS, this should be a template image (grayscale with transparency)
    // For now, create a minimal icon - will be replaced with actual icon in Phase 5
    if (process.platform === 'darwin') {
      // macOS: Use a template image
      const iconPath = path.join(__dirname, '../../assets/tray-iconTemplate.png');
      try {
        return nativeImage.createFromPath(iconPath);
      } catch {
        // Fallback to empty icon if asset doesn't exist yet
        return nativeImage.createEmpty();
      }
    } else {
      // Windows/Linux: Use a colored icon
      const iconPath = path.join(__dirname, '../../assets/tray-icon.png');
      try {
        return nativeImage.createFromPath(iconPath);
      } catch {
        return nativeImage.createEmpty();
      }
    }
  }

  private updateTitle(state: TimerState): void {
    if (!this.tray) return;

    const timeStr = formatTime(state.remainingSeconds);

    switch (state.phase) {
      case TimerPhase.Working:
      case TimerPhase.PreBreakNotification:
        this.tray.setTitle(timeStr);
        break;
      case TimerPhase.InBreak:
        this.tray.setTitle(`🔴 ${timeStr}`);
        break;
      case TimerPhase.Paused:
        this.tray.setTitle('⏸');
        break;
    }
  }

  private updateMenu(): void {
    if (!this.tray) return;

    const state = this.currentState;
    const isPaused = state?.isPaused ?? false;
    const isInBreak = state?.phase === TimerPhase.InBreak;

    const menuTemplate: MenuItemConstructorOptions[] = [
      {
        label: this.getStatusLabel(),
        enabled: false,
      },
      { type: 'separator' },
      {
        label: 'Pause',
        click: () => this.callbacks.onPause(),
        enabled: !isPaused && !isInBreak,
        visible: !isPaused,
      },
      {
        label: 'Resume',
        click: () => this.callbacks.onResume(),
        visible: isPaused,
      },
      {
        label: 'Take Break Now',
        click: () => this.callbacks.onTakeBreakNow(),
        enabled: !isInBreak && !isPaused,
      },
      {
        label: 'Skip This Break',
        click: () => this.callbacks.onSkipBreak(),
        enabled: !isPaused,
      },
      { type: 'separator' },
      {
        label: 'Settings...',
        click: () => this.callbacks.onOpenSettings(),
        accelerator: 'CmdOrCtrl+,',
      },
      { type: 'separator' },
      {
        label: 'Quit LookAwry',
        click: () => this.callbacks.onQuit(),
        accelerator: 'CmdOrCtrl+Q',
      },
    ];

    const menu = Menu.buildFromTemplate(menuTemplate);
    this.tray.setContextMenu(menu);
  }

  private getStatusLabel(): string {
    if (!this.currentState) {
      return 'Initializing...';
    }

    const state = this.currentState;
    const timeStr = formatTime(state.remainingSeconds);

    switch (state.phase) {
      case TimerPhase.Working:
        return `Next break in ${timeStr}`;
      case TimerPhase.PreBreakNotification:
        return `Break in ${timeStr}!`;
      case TimerPhase.InBreak:
        return `On break: ${timeStr} remaining`;
      case TimerPhase.Paused:
        return state.isSmartPaused
          ? 'Smart paused (call detected)'
          : 'Paused';
    }
  }
}
