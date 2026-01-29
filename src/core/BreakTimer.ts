import {
  TimerState,
  TimerPhase,
  createTimerState,
} from './TimerState';
import {
  Settings,
  createDefaultSettings,
  getEffectiveWorkDurationMinutes,
  getEffectiveBreakDurationSeconds,
} from './Settings';
import { TimeSource, SystemTimeSource } from './TimeSource';

/**
 * Events emitted by the break timer
 */
export type BreakTimerEvent =
  | { type: 'tick'; state: TimerState }
  | { type: 'preBreakWarning'; secondsRemaining: number }
  | { type: 'breakStarted' }
  | { type: 'breakEnded' }
  | { type: 'paused' }
  | { type: 'resumed' }
  | { type: 'smartPauseActivated' }
  | { type: 'smartPauseDeactivated' };

export type BreakTimerEventHandler = (event: BreakTimerEvent) => void;

/**
 * Core break timer logic - manages work/break cycles.
 * This is a pure state machine; the caller handles actual Timer scheduling.
 */
export class BreakTimer {
  private _state: TimerState;
  private _settings: Settings;
  private timeSource: TimeSource;
  private eventHandler: BreakTimerEventHandler | null = null;
  private phaseBeforePause: TimerPhase = TimerPhase.Working;

  /**
   * Pre-break notification threshold in seconds
   */
  static readonly PRE_BREAK_WARNING_THRESHOLD = 60;

  constructor(
    settings: Settings = createDefaultSettings(),
    timeSource: TimeSource = new SystemTimeSource()
  ) {
    this._settings = settings;
    this.timeSource = timeSource;

    const workSeconds = getEffectiveWorkDurationMinutes(settings) * 60;
    const breakSeconds = getEffectiveBreakDurationSeconds(settings);

    this._state = createTimerState({
      phase: TimerPhase.Working,
      remainingSeconds: workSeconds,
      workDurationSeconds: workSeconds,
      breakDurationSeconds: breakSeconds,
    });
  }

  /**
   * Get current timer state (immutable copy)
   */
  get state(): TimerState {
    return { ...this._state };
  }

  /**
   * Get current settings
   */
  get settings(): Settings {
    return { ...this._settings };
  }

  /**
   * Set event handler for timer events
   */
  onEvent(handler: BreakTimerEventHandler): void {
    this.eventHandler = handler;
  }

  /**
   * Update settings and reconfigure timer
   */
  updateSettings(newSettings: Settings): void {
    this._settings = { ...newSettings };
    this._state.workDurationSeconds =
      getEffectiveWorkDurationMinutes(newSettings) * 60;
    this._state.breakDurationSeconds =
      getEffectiveBreakDurationSeconds(newSettings);
  }

  /**
   * Reset timer to start of work period with current settings
   */
  resetTimer(): void {
    this._state.phase = TimerPhase.Working;
    this._state.remainingSeconds = this._state.workDurationSeconds;
    this._state.isPaused = false;
    this._state.isSmartPaused = false;
    this._state.pausedUntil = null;
    this.emit({ type: 'tick', state: this.state });
  }

  /**
   * Called every second by the scheduler (setInterval, etc.)
   */
  tick(): void {
    if (this._state.isPaused) {
      return;
    }

    this._state.remainingSeconds -= 1;

    if (this._state.remainingSeconds <= 0) {
      this.handleTimerComplete();
    } else if (
      this._state.phase === TimerPhase.Working &&
      this._state.remainingSeconds <= BreakTimer.PRE_BREAK_WARNING_THRESHOLD
    ) {
      this.transitionToPreBreakNotification();
    }

    this.emit({ type: 'tick', state: this.state });
  }

  /**
   * Skip to a specific time remaining (for testing/CLI)
   */
  setRemainingSeconds(seconds: number): void {
    this._state.remainingSeconds = Math.max(0, seconds);
  }

  /**
   * Pause the timer
   */
  pause(): void {
    if (this._state.isPaused) {
      return;
    }
    this.phaseBeforePause = this._state.phase;
    this._state.isPaused = true;
    this._state.phase = TimerPhase.Paused;
    this.emit({ type: 'paused' });
  }

  /**
   * Resume the timer
   */
  resume(): void {
    if (!this._state.isPaused) {
      return;
    }
    this._state.isPaused = false;
    this._state.pausedUntil = null;
    this._state.isSmartPaused = false;
    // Restore to working (or preBreakNotification if close to break)
    if (this._state.remainingSeconds <= BreakTimer.PRE_BREAK_WARNING_THRESHOLD) {
      this._state.phase = TimerPhase.PreBreakNotification;
    } else {
      this._state.phase = TimerPhase.Working;
    }
    this.emit({ type: 'resumed' });
  }

  /**
   * Pause for a specific duration
   */
  pauseFor(minutes: number): void {
    const pausedUntil = new Date(
      this.timeSource.now().getTime() + minutes * 60 * 1000
    );
    this._state.pausedUntil = pausedUntil;
    this.pause();
  }

  /**
   * Skip the next break and reset work timer
   */
  skipBreak(): void {
    this.resetWorkTimer();
  }

  /**
   * Start a break immediately
   */
  startBreakNow(): void {
    this.beginBreak();
  }

  /**
   * Delay the break by specified minutes
   */
  delayBreak(minutes: number): void {
    this._state.remainingSeconds += minutes * 60;
    this._state.phase = TimerPhase.Working;
  }

  /**
   * End the current break early
   */
  endBreakEarly(): void {
    if (this._state.phase !== TimerPhase.InBreak) {
      return;
    }
    this.endBreak();
  }

  /**
   * Handle smart pause activation (camera/mic in use)
   */
  activateSmartPause(): void {
    if (!this._settings.smartPauseEnabled || this._state.isSmartPaused) {
      return;
    }
    this._state.isSmartPaused = true;
    if (
      this._state.phase === TimerPhase.Working ||
      this._state.phase === TimerPhase.PreBreakNotification
    ) {
      this.pause();
      this.emit({ type: 'smartPauseActivated' });
    }
  }

  /**
   * Handle smart pause deactivation
   */
  deactivateSmartPause(): void {
    if (!this._state.isSmartPaused) {
      return;
    }
    this._state.isSmartPaused = false;
    if (this._state.isPaused) {
      this.resume();
      this.emit({ type: 'smartPauseDeactivated' });
    }
  }

  /**
   * Get current state (for CLI output)
   */
  currentState(): TimerState {
    return this.state;
  }

  // MARK: - Private Methods

  private transitionToPreBreakNotification(): void {
    if (this._state.phase !== TimerPhase.Working) {
      return;
    }
    this._state.phase = TimerPhase.PreBreakNotification;
    this.emit({
      type: 'preBreakWarning',
      secondsRemaining: this._state.remainingSeconds,
    });
  }

  private handleTimerComplete(): void {
    switch (this._state.phase) {
      case TimerPhase.Working:
      case TimerPhase.PreBreakNotification:
        this.beginBreak();
        break;
      case TimerPhase.InBreak:
        this.endBreak();
        break;
      case TimerPhase.Paused:
        // Do nothing
        break;
    }
  }

  private beginBreak(): void {
    this._state.phase = TimerPhase.InBreak;
    this._state.remainingSeconds = this._state.breakDurationSeconds;
    this.emit({ type: 'breakStarted' });
  }

  private endBreak(): void {
    this.emit({ type: 'breakEnded' });
    this.resetWorkTimer();
  }

  private resetWorkTimer(): void {
    this._state.phase = TimerPhase.Working;
    this._state.remainingSeconds = this._state.workDurationSeconds;
  }

  private emit(event: BreakTimerEvent): void {
    if (this.eventHandler) {
      this.eventHandler(event);
    }
  }

  // MARK: - Simulation Support (for CLI verification)

  /**
   * Simulate multiple ticks (for CLI/testing)
   */
  simulateTicks(count: number): void {
    for (let i = 0; i < count; i++) {
      this.tick();
    }
  }

  /**
   * Fast-forward to just before break
   */
  fastForwardToPreBreak(): void {
    this._state.remainingSeconds = BreakTimer.PRE_BREAK_WARNING_THRESHOLD + 1;
    this.tick(); // Trigger transition
  }

  /**
   * Fast-forward to break
   */
  fastForwardToBreak(): void {
    this._state.remainingSeconds = 1;
    this.tick(); // Trigger break
  }
}
