import { BreakTimer, BreakTimerEvent } from '../BreakTimer';
import { TimerPhase } from '../TimerState';
import { Settings, createDefaultSettings } from '../Settings';
import { BreakPreset } from '../BreakPreset';
import { MockTimeSource } from '../TimeSource';

describe('BreakTimer', () => {
  // MARK: - Initialization Tests

  describe('initialization', () => {
    it('initializes with default settings', () => {
      const timer = new BreakTimer();
      const state = timer.currentState();

      expect(state.phase).toBe(TimerPhase.Working);
      expect(state.remainingSeconds).toBe(20 * 60); // Default 20-20-20
      expect(state.isPaused).toBe(false);
    });

    it('initializes with custom settings', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 30,
        customBreakDurationSeconds: 120,
      };
      const timer = new BreakTimer(settings);
      const state = timer.currentState();

      expect(state.remainingSeconds).toBe(30 * 60);
      expect(state.workDurationSeconds).toBe(30 * 60);
      expect(state.breakDurationSeconds).toBe(120);
    });

    it('initializes with Pomodoro settings', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Pomodoro,
      };
      const timer = new BreakTimer(settings);
      const state = timer.currentState();

      expect(state.remainingSeconds).toBe(25 * 60);
      expect(state.breakDurationSeconds).toBe(300);
    });
  });

  // MARK: - Tick Tests

  describe('tick', () => {
    it('decrements remaining seconds on tick', () => {
      const timer = new BreakTimer();
      const initialSeconds = timer.currentState().remainingSeconds;

      timer.tick();

      expect(timer.currentState().remainingSeconds).toBe(initialSeconds - 1);
    });

    it('decrements by correct amount over multiple ticks', () => {
      const timer = new BreakTimer();
      const initialSeconds = timer.currentState().remainingSeconds;

      timer.simulateTicks(10);

      expect(timer.currentState().remainingSeconds).toBe(initialSeconds - 10);
    });

    it('does not decrement when paused', () => {
      const timer = new BreakTimer();
      const initialSeconds = timer.currentState().remainingSeconds;

      timer.pause();
      timer.tick();

      expect(timer.currentState().remainingSeconds).toBe(initialSeconds);
    });
  });

  // MARK: - Phase Transition Tests

  describe('phase transitions', () => {
    it('transitions to pre-break notification at threshold', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 2,
      };
      const timer = new BreakTimer(settings);

      timer.setRemainingSeconds(BreakTimer.PRE_BREAK_WARNING_THRESHOLD + 1);
      expect(timer.currentState().phase).toBe(TimerPhase.Working);

      timer.tick();
      expect(timer.currentState().phase).toBe(TimerPhase.PreBreakNotification);
    });

    it('transitions to break when timer completes', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 1,
        customBreakDurationSeconds: 30,
      };
      const timer = new BreakTimer(settings);

      timer.setRemainingSeconds(1);
      timer.tick();

      expect(timer.currentState().phase).toBe(TimerPhase.InBreak);
      expect(timer.currentState().remainingSeconds).toBe(30);
    });

    it('transitions back to working after break', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 1,
        customBreakDurationSeconds: 5,
      };
      const timer = new BreakTimer(settings);

      // Fast forward to break
      timer.fastForwardToBreak();
      expect(timer.currentState().phase).toBe(TimerPhase.InBreak);

      // Simulate break duration
      timer.simulateTicks(5);

      expect(timer.currentState().phase).toBe(TimerPhase.Working);
      expect(timer.currentState().remainingSeconds).toBe(60); // 1 minute
    });
  });

  // MARK: - Pause/Resume Tests

  describe('pause/resume', () => {
    it('pauses the timer', () => {
      const timer = new BreakTimer();

      timer.pause();

      expect(timer.currentState().isPaused).toBe(true);
      expect(timer.currentState().phase).toBe(TimerPhase.Paused);
    });

    it('resumes the timer', () => {
      const timer = new BreakTimer();

      timer.pause();
      timer.resume();

      expect(timer.currentState().isPaused).toBe(false);
      expect(timer.currentState().phase).toBe(TimerPhase.Working);
    });

    it('resumes to preBreakNotification if near threshold', () => {
      const timer = new BreakTimer();

      timer.setRemainingSeconds(30); // Within threshold
      timer.pause();
      timer.resume();

      expect(timer.currentState().phase).toBe(TimerPhase.PreBreakNotification);
    });

    it('pauses for specific duration', () => {
      const mockTime = new MockTimeSource();
      const timer = new BreakTimer(createDefaultSettings(), mockTime);

      timer.pauseFor(30);

      expect(timer.currentState().isPaused).toBe(true);
      expect(timer.currentState().pausedUntil).not.toBeNull();

      const expectedTime = new Date(
        mockTime.now().getTime() + 30 * 60 * 1000
      );
      expect(timer.currentState().pausedUntil?.getTime()).toBe(
        expectedTime.getTime()
      );
    });

    it('ignores double resume', () => {
      const timer = new BreakTimer();
      timer.pause();
      timer.resume();
      timer.resume(); // Should be no-op

      expect(timer.currentState().isPaused).toBe(false);
    });

    it('ignores double pause', () => {
      const timer = new BreakTimer();
      timer.pause();
      timer.pause(); // Should be no-op

      expect(timer.currentState().isPaused).toBe(true);
    });
  });

  // MARK: - Skip/Delay Tests

  describe('skip/delay', () => {
    it('skips break and resets work timer', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 1,
      };
      const timer = new BreakTimer(settings);

      timer.setRemainingSeconds(30);
      timer.skipBreak();

      expect(timer.currentState().phase).toBe(TimerPhase.Working);
      expect(timer.currentState().remainingSeconds).toBe(60);
    });

    it('delays break by specified minutes', () => {
      const timer = new BreakTimer();
      timer.setRemainingSeconds(30);
      const expected = 30 + 5 * 60;

      timer.delayBreak(5);

      expect(timer.currentState().remainingSeconds).toBe(expected);
      expect(timer.currentState().phase).toBe(TimerPhase.Working);
    });

    it('starts break immediately', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Custom,
        customBreakDurationSeconds: 45,
      };
      const timer = new BreakTimer(settings);

      timer.startBreakNow();

      expect(timer.currentState().phase).toBe(TimerPhase.InBreak);
      expect(timer.currentState().remainingSeconds).toBe(45);
    });

    it('ends break early', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 1,
        customBreakDurationSeconds: 30,
      };
      const timer = new BreakTimer(settings);

      timer.startBreakNow();
      expect(timer.currentState().phase).toBe(TimerPhase.InBreak);

      timer.endBreakEarly();

      expect(timer.currentState().phase).toBe(TimerPhase.Working);
      expect(timer.currentState().remainingSeconds).toBe(60);
    });

    it('ignores endBreakEarly when not in break', () => {
      const timer = new BreakTimer();
      const initialState = timer.currentState();

      timer.endBreakEarly();

      expect(timer.currentState().remainingSeconds).toBe(
        initialState.remainingSeconds
      );
    });
  });

  // MARK: - Smart Pause Tests

  describe('smart pause', () => {
    it('activates smart pause when enabled', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        smartPauseEnabled: true,
      };
      const timer = new BreakTimer(settings);

      timer.activateSmartPause();

      expect(timer.currentState().isSmartPaused).toBe(true);
      expect(timer.currentState().isPaused).toBe(true);
    });

    it('deactivates smart pause', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        smartPauseEnabled: true,
      };
      const timer = new BreakTimer(settings);

      timer.activateSmartPause();
      timer.deactivateSmartPause();

      expect(timer.currentState().isSmartPaused).toBe(false);
      expect(timer.currentState().isPaused).toBe(false);
    });

    it('ignores smart pause when disabled in settings', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        smartPauseEnabled: false,
      };
      const timer = new BreakTimer(settings);

      timer.activateSmartPause();

      expect(timer.currentState().isSmartPaused).toBe(false);
      expect(timer.currentState().isPaused).toBe(false);
    });

    it('does not activate smart pause during break', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        smartPauseEnabled: true,
      };
      const timer = new BreakTimer(settings);

      timer.startBreakNow();
      timer.activateSmartPause();

      expect(timer.currentState().isPaused).toBe(false);
      expect(timer.currentState().phase).toBe(TimerPhase.InBreak);
    });
  });

  // MARK: - Event Handler Tests

  describe('events', () => {
    it('emits tick events', () => {
      const timer = new BreakTimer();
      let tickCount = 0;

      timer.onEvent((event) => {
        if (event.type === 'tick') {
          tickCount += 1;
        }
      });

      timer.simulateTicks(5);

      expect(tickCount).toBe(5);
    });

    it('emits breakStarted event', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 1,
      };
      const timer = new BreakTimer(settings);
      let breakStarted = false;

      timer.onEvent((event) => {
        if (event.type === 'breakStarted') {
          breakStarted = true;
        }
      });

      timer.fastForwardToBreak();

      expect(breakStarted).toBe(true);
    });

    it('emits breakEnded event', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 1,
        customBreakDurationSeconds: 5,
      };
      const timer = new BreakTimer(settings);
      let breakEnded = false;

      timer.onEvent((event) => {
        if (event.type === 'breakEnded') {
          breakEnded = true;
        }
      });

      timer.fastForwardToBreak();
      timer.simulateTicks(5);

      expect(breakEnded).toBe(true);
    });

    it('emits preBreakWarning event', () => {
      const timer = new BreakTimer();
      let warningReceived = false;
      let warningSeconds = 0;

      timer.onEvent((event) => {
        if (event.type === 'preBreakWarning') {
          warningReceived = true;
          warningSeconds = event.secondsRemaining;
        }
      });

      timer.fastForwardToPreBreak();

      expect(warningReceived).toBe(true);
      expect(warningSeconds).toBe(BreakTimer.PRE_BREAK_WARNING_THRESHOLD);
    });

    it('emits paused event', () => {
      const timer = new BreakTimer();
      let pauseReceived = false;

      timer.onEvent((event) => {
        if (event.type === 'paused') {
          pauseReceived = true;
        }
      });

      timer.pause();

      expect(pauseReceived).toBe(true);
    });

    it('emits resumed event', () => {
      const timer = new BreakTimer();
      let resumeReceived = false;

      timer.onEvent((event) => {
        if (event.type === 'resumed') {
          resumeReceived = true;
        }
      });

      timer.pause();
      timer.resume();

      expect(resumeReceived).toBe(true);
    });

    it('emits smartPauseActivated event', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        smartPauseEnabled: true,
      };
      const timer = new BreakTimer(settings);
      let smartPauseActivated = false;

      timer.onEvent((event) => {
        if (event.type === 'smartPauseActivated') {
          smartPauseActivated = true;
        }
      });

      timer.activateSmartPause();

      expect(smartPauseActivated).toBe(true);
    });

    it('emits smartPauseDeactivated event', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        smartPauseEnabled: true,
      };
      const timer = new BreakTimer(settings);
      let smartPauseDeactivated = false;

      timer.onEvent((event) => {
        if (event.type === 'smartPauseDeactivated') {
          smartPauseDeactivated = true;
        }
      });

      timer.activateSmartPause();
      timer.deactivateSmartPause();

      expect(smartPauseDeactivated).toBe(true);
    });
  });

  // MARK: - Settings Update Tests

  describe('updateSettings', () => {
    it('updates timer with new settings', () => {
      const timer = new BreakTimer();

      const newSettings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Pomodoro,
      };
      timer.updateSettings(newSettings);

      expect(timer.settings.breakPreset).toBe(BreakPreset.Pomodoro);
      expect(timer.currentState().workDurationSeconds).toBe(25 * 60);
      expect(timer.currentState().breakDurationSeconds).toBe(300);
    });
  });

  // MARK: - Simulation Helper Tests

  describe('simulation helpers', () => {
    it('fast forwards to pre-break', () => {
      const timer = new BreakTimer();

      timer.fastForwardToPreBreak();

      expect(timer.currentState().phase).toBe(TimerPhase.PreBreakNotification);
      expect(timer.currentState().remainingSeconds).toBe(
        BreakTimer.PRE_BREAK_WARNING_THRESHOLD
      );
    });

    it('fast forwards to break', () => {
      const timer = new BreakTimer();

      timer.fastForwardToBreak();

      expect(timer.currentState().phase).toBe(TimerPhase.InBreak);
    });
  });

  // MARK: - Full Cycle Test

  describe('full work/break cycle', () => {
    it('completes a full work-break cycle', () => {
      const settings: Settings = {
        ...createDefaultSettings(),
        breakPreset: BreakPreset.Custom,
        customWorkDurationMinutes: 1,
        customBreakDurationSeconds: 5,
      };
      const timer = new BreakTimer(settings);

      // Start in working
      expect(timer.currentState().phase).toBe(TimerPhase.Working);
      expect(timer.currentState().remainingSeconds).toBe(60);

      // Work until pre-break notification
      timer.setRemainingSeconds(BreakTimer.PRE_BREAK_WARNING_THRESHOLD + 1);
      timer.tick();
      expect(timer.currentState().phase).toBe(TimerPhase.PreBreakNotification);

      // Work until break
      timer.setRemainingSeconds(1);
      timer.tick();
      expect(timer.currentState().phase).toBe(TimerPhase.InBreak);
      expect(timer.currentState().remainingSeconds).toBe(5);

      // Complete break
      timer.simulateTicks(5);
      expect(timer.currentState().phase).toBe(TimerPhase.Working);
      expect(timer.currentState().remainingSeconds).toBe(60);
    });
  });

  // MARK: - State Immutability Tests

  describe('state immutability', () => {
    it('returns immutable state copies', () => {
      const timer = new BreakTimer();
      const state1 = timer.currentState();

      timer.tick();
      const state2 = timer.currentState();

      expect(state1.remainingSeconds).not.toBe(state2.remainingSeconds);
    });

    it('returns immutable settings copies', () => {
      const timer = new BreakTimer();
      const settings1 = timer.settings;

      // Mutating returned settings should not affect internal state
      (settings1 as any).breakPreset = BreakPreset.Pomodoro;

      expect(timer.settings.breakPreset).toBe(BreakPreset.TwentyTwentyTwenty);
    });
  });
});
