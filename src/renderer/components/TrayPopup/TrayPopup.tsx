import { useEffect, useState } from 'react';
import { testIds } from '../../testIds';
import type { SerializedTimerState } from '../../../preload';
import './TrayPopup.css';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function getPhaseLabel(phase: string): string {
  switch (phase) {
    case 'working':
      return 'Working';
    case 'onBreak':
      return 'On Break';
    case 'idle':
      return 'Idle';
    default:
      return phase;
  }
}

export function TrayPopup() {
  const [state, setState] = useState<SerializedTimerState | null>(null);

  useEffect(() => {
    // Get initial state
    window.lookAwry.timer.getState().then(setState);

    // Subscribe to state updates
    const unsubscribe = window.lookAwry.timer.onStateUpdate(setState);
    return unsubscribe;
  }, []);

  if (!state) {
    return (
      <div className="tray-popup" data-testid={testIds.trayPopup}>
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const isWorking = state.phase === 'working';
  const isOnBreak = state.phase === 'onBreak';
  const isPaused = state.isPaused || state.isSmartPaused;

  const handlePause = () => window.lookAwry.timer.pause();
  const handleResume = () => window.lookAwry.timer.resume();
  const handleTakeBreak = () => window.lookAwry.timer.takeBreakNow();
  const handleSkipBreak = () => window.lookAwry.timer.skipBreak();
  const handleOpenSettings = () => window.lookAwry.window.openSettings();

  return (
    <div className="tray-popup" data-testid={testIds.trayPopup}>
      <div className="timer-section">
        <div className="timer-display" data-testid={testIds.timerDisplay}>
          {formatTime(state.remainingSeconds)}
        </div>
        <div className="timer-phase" data-testid={testIds.timerPhase}>
          {getPhaseLabel(state.phase)}
          {isPaused && ' (Paused)'}
          {state.isSmartPaused && ' (Smart)'}
        </div>
      </div>

      <div className="controls">
        {isWorking && (
          <>
            {isPaused ? (
              <button
                className="control-btn primary"
                data-testid={testIds.resumeButton}
                onClick={handleResume}
              >
                Resume
              </button>
            ) : (
              <button
                className="control-btn"
                data-testid={testIds.pauseButton}
                onClick={handlePause}
              >
                Pause
              </button>
            )}
            <button
              className="control-btn"
              data-testid={testIds.takeBreakButton}
              onClick={handleTakeBreak}
            >
              Take Break Now
            </button>
          </>
        )}

        {isOnBreak && (
          <button
            className="control-btn"
            data-testid={testIds.skipBreakButton}
            onClick={handleSkipBreak}
          >
            Skip Break
          </button>
        )}
      </div>

      <div className="footer">
        <button
          className="settings-btn"
          data-testid={testIds.settingsButton}
          onClick={handleOpenSettings}
        >
          Settings
        </button>
      </div>
    </div>
  );
}
