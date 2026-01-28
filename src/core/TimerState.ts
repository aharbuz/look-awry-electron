/**
 * Represents the current phase of the break timer
 */
export enum TimerPhase {
  Working = 'working',
  PreBreakNotification = 'preBreakNotification',
  InBreak = 'inBreak',
  Paused = 'paused',
}

/**
 * Represents the current state of the break timer.
 * This is a plain object for testability; React layer can use this with useState.
 */
export interface TimerState {
  phase: TimerPhase;
  remainingSeconds: number;
  isPaused: boolean;
  pausedUntil: Date | null;
  isSmartPaused: boolean;
  workDurationSeconds: number;
  breakDurationSeconds: number;
}

/**
 * Create a default timer state
 */
export function createTimerState(
  options: Partial<TimerState> = {}
): TimerState {
  return {
    phase: TimerPhase.Working,
    remainingSeconds: 0,
    isPaused: false,
    pausedUntil: null,
    isSmartPaused: false,
    workDurationSeconds: 1200, // 20 minutes
    breakDurationSeconds: 20,
    ...options,
  };
}

/**
 * Format time as MM:SS
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Get formatted time string from state
 */
export function getFormattedTime(state: TimerState): string {
  return formatTime(state.remainingSeconds);
}

/**
 * Calculate progress percentage (0.0 to 1.0) for current phase
 */
export function getProgress(state: TimerState): number {
  let totalSeconds: number;

  switch (state.phase) {
    case TimerPhase.Working:
    case TimerPhase.PreBreakNotification:
      totalSeconds = state.workDurationSeconds;
      break;
    case TimerPhase.InBreak:
      totalSeconds = state.breakDurationSeconds;
      break;
    case TimerPhase.Paused:
      return 0.0;
  }

  if (totalSeconds <= 0) return 0.0;
  return 1.0 - state.remainingSeconds / totalSeconds;
}

/**
 * Get human-readable status description
 */
export function getStatusDescription(state: TimerState): string {
  const timeStr = getFormattedTime(state);

  switch (state.phase) {
    case TimerPhase.Working:
      return `Working - ${timeStr} until break`;
    case TimerPhase.PreBreakNotification:
      return `Break coming in ${timeStr}`;
    case TimerPhase.InBreak:
      return `On break - ${timeStr} remaining`;
    case TimerPhase.Paused:
      if (state.pausedUntil) {
        const timeFormatter = new Intl.DateTimeFormat('en-US', {
          timeStyle: 'short',
        });
        return `Paused until ${timeFormatter.format(state.pausedUntil)}`;
      }
      return state.isSmartPaused
        ? 'Smart paused (call/video detected)'
        : 'Paused';
  }
}

/**
 * Get CLI-friendly description
 */
export function getTimerStateCliDescription(state: TimerState): string {
  const progress = getProgress(state);
  return `Phase: ${state.phase}
Time Remaining: ${getFormattedTime(state)}
Progress: ${Math.round(progress * 100)}%
Status: ${getStatusDescription(state)}`;
}
