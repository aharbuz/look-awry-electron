import {
  TimerPhase,
  TimerState,
  createTimerState,
  formatTime,
  getFormattedTime,
  getProgress,
  getStatusDescription,
  getTimerStateCliDescription,
} from '../TimerState';

describe('TimerPhase', () => {
  it('has correct raw values', () => {
    expect(TimerPhase.Working).toBe('working');
    expect(TimerPhase.PreBreakNotification).toBe('preBreakNotification');
    expect(TimerPhase.InBreak).toBe('inBreak');
    expect(TimerPhase.Paused).toBe('paused');
  });
});

describe('createTimerState', () => {
  it('creates default state', () => {
    const state = createTimerState();
    expect(state.phase).toBe(TimerPhase.Working);
    expect(state.remainingSeconds).toBe(0);
    expect(state.isPaused).toBe(false);
    expect(state.pausedUntil).toBeNull();
    expect(state.isSmartPaused).toBe(false);
    expect(state.workDurationSeconds).toBe(1200);
    expect(state.breakDurationSeconds).toBe(20);
  });

  it('accepts partial options', () => {
    const state = createTimerState({
      phase: TimerPhase.InBreak,
      remainingSeconds: 30,
    });
    expect(state.phase).toBe(TimerPhase.InBreak);
    expect(state.remainingSeconds).toBe(30);
    expect(state.isPaused).toBe(false); // Default
  });

  it('accepts all options', () => {
    const pausedUntil = new Date();
    const state = createTimerState({
      phase: TimerPhase.Paused,
      remainingSeconds: 100,
      isPaused: true,
      pausedUntil,
      isSmartPaused: true,
      workDurationSeconds: 1500,
      breakDurationSeconds: 300,
    });
    expect(state.phase).toBe(TimerPhase.Paused);
    expect(state.remainingSeconds).toBe(100);
    expect(state.isPaused).toBe(true);
    expect(state.pausedUntil).toBe(pausedUntil);
    expect(state.isSmartPaused).toBe(true);
    expect(state.workDurationSeconds).toBe(1500);
    expect(state.breakDurationSeconds).toBe(300);
  });
});

describe('formatTime', () => {
  it('formats 0 seconds as 00:00', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  it('formats seconds only', () => {
    expect(formatTime(45)).toBe('00:45');
  });

  it('formats minutes and seconds', () => {
    expect(formatTime(125)).toBe('02:05');
  });

  it('formats 20 minutes (20-20-20 work)', () => {
    expect(formatTime(1200)).toBe('20:00');
  });

  it('formats 25 minutes (Pomodoro work)', () => {
    expect(formatTime(1500)).toBe('25:00');
  });

  it('pads single digit minutes', () => {
    expect(formatTime(65)).toBe('01:05');
  });

  it('pads single digit seconds', () => {
    expect(formatTime(9)).toBe('00:09');
  });
});

describe('getFormattedTime', () => {
  it('formats state remaining seconds', () => {
    const state = createTimerState({ remainingSeconds: 305 });
    expect(getFormattedTime(state)).toBe('05:05');
  });
});

describe('getProgress', () => {
  describe('working phase', () => {
    it('returns 0 at start of work', () => {
      const state = createTimerState({
        phase: TimerPhase.Working,
        remainingSeconds: 1200,
        workDurationSeconds: 1200,
      });
      expect(getProgress(state)).toBe(0);
    });

    it('returns 0.5 at halfway through work', () => {
      const state = createTimerState({
        phase: TimerPhase.Working,
        remainingSeconds: 600,
        workDurationSeconds: 1200,
      });
      expect(getProgress(state)).toBe(0.5);
    });

    it('returns ~1 at end of work', () => {
      const state = createTimerState({
        phase: TimerPhase.Working,
        remainingSeconds: 1,
        workDurationSeconds: 1200,
      });
      expect(getProgress(state)).toBeCloseTo(0.999, 2);
    });
  });

  describe('preBreakNotification phase', () => {
    it('calculates progress based on work duration', () => {
      const state = createTimerState({
        phase: TimerPhase.PreBreakNotification,
        remainingSeconds: 60,
        workDurationSeconds: 1200,
      });
      expect(getProgress(state)).toBe(0.95);
    });
  });

  describe('inBreak phase', () => {
    it('returns 0 at start of break', () => {
      const state = createTimerState({
        phase: TimerPhase.InBreak,
        remainingSeconds: 20,
        breakDurationSeconds: 20,
      });
      expect(getProgress(state)).toBe(0);
    });

    it('returns 0.5 at halfway through break', () => {
      const state = createTimerState({
        phase: TimerPhase.InBreak,
        remainingSeconds: 10,
        breakDurationSeconds: 20,
      });
      expect(getProgress(state)).toBe(0.5);
    });
  });

  describe('paused phase', () => {
    it('returns 0 when paused', () => {
      const state = createTimerState({
        phase: TimerPhase.Paused,
        remainingSeconds: 600,
      });
      expect(getProgress(state)).toBe(0);
    });
  });

  describe('edge cases', () => {
    it('returns 0 when workDurationSeconds is 0', () => {
      const state = createTimerState({
        phase: TimerPhase.Working,
        remainingSeconds: 100,
        workDurationSeconds: 0,
      });
      expect(getProgress(state)).toBe(0);
    });

    it('returns 0 when breakDurationSeconds is 0', () => {
      const state = createTimerState({
        phase: TimerPhase.InBreak,
        remainingSeconds: 10,
        breakDurationSeconds: 0,
      });
      expect(getProgress(state)).toBe(0);
    });
  });
});

describe('getStatusDescription', () => {
  it('shows working status', () => {
    const state = createTimerState({
      phase: TimerPhase.Working,
      remainingSeconds: 1200,
    });
    expect(getStatusDescription(state)).toBe('Working - 20:00 until break');
  });

  it('shows pre-break notification status', () => {
    const state = createTimerState({
      phase: TimerPhase.PreBreakNotification,
      remainingSeconds: 45,
    });
    expect(getStatusDescription(state)).toBe('Break coming in 00:45');
  });

  it('shows in break status', () => {
    const state = createTimerState({
      phase: TimerPhase.InBreak,
      remainingSeconds: 15,
    });
    expect(getStatusDescription(state)).toBe('On break - 00:15 remaining');
  });

  it('shows basic paused status', () => {
    const state = createTimerState({
      phase: TimerPhase.Paused,
      isPaused: true,
    });
    expect(getStatusDescription(state)).toBe('Paused');
  });

  it('shows smart paused status', () => {
    const state = createTimerState({
      phase: TimerPhase.Paused,
      isPaused: true,
      isSmartPaused: true,
    });
    expect(getStatusDescription(state)).toBe(
      'Smart paused (call/video detected)'
    );
  });

  it('shows paused until status', () => {
    const pausedUntil = new Date('2024-01-15T14:30:00');
    const state = createTimerState({
      phase: TimerPhase.Paused,
      isPaused: true,
      pausedUntil,
    });
    const desc = getStatusDescription(state);
    expect(desc).toContain('Paused until');
  });
});

describe('getTimerStateCliDescription', () => {
  it('includes all relevant info', () => {
    const state = createTimerState({
      phase: TimerPhase.Working,
      remainingSeconds: 600,
      workDurationSeconds: 1200,
    });
    const desc = getTimerStateCliDescription(state);
    expect(desc).toContain('Phase: working');
    expect(desc).toContain('Time Remaining: 10:00');
    expect(desc).toContain('Progress: 50%');
    expect(desc).toContain('Status:');
  });
});
