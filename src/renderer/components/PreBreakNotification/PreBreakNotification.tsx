import { useEffect, useState } from 'react';
import { testIds } from '../../testIds';
import type { SerializedTimerEvent } from '../../../preload';
import './PreBreakNotification.css';

export function PreBreakNotification() {
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);

  useEffect(() => {
    // Fetch initial state to show countdown immediately (not "Soon")
    window.lookAwry.timer.getState().then((state) => {
      if (state.remainingSeconds <= 60) {
        setSecondsRemaining(state.remainingSeconds);
      }
    });

    const unsubscribe = window.lookAwry.timer.onEvent((event: SerializedTimerEvent) => {
      if (event.type === 'preBreakWarning' && event.secondsRemaining !== undefined) {
        setSecondsRemaining(event.secondsRemaining);
      } else if (event.type === 'tick' && event.state?.phase === 'preBreakNotification') {
        // Update countdown on each tick during pre-break phase
        setSecondsRemaining(event.state.remainingSeconds);
      } else if (event.type === 'breakStarted') {
        // Close the notification when break starts
        window.lookAwry.window.close();
      }
    });

    return unsubscribe;
  }, []);

  const handleTakeBreak = () => {
    window.lookAwry.timer.takeBreakNow();
  };

  const handleSkip = () => {
    window.lookAwry.timer.skipBreak();
    window.lookAwry.window.close();
  };

  return (
    <div className="pre-break-notification" data-testid={testIds.preBreakNotification}>
      <div className="notification-content">
        <div className="notification-title">Break Coming Up</div>
        <div
          className="notification-countdown"
          data-testid={testIds.preBreakCountdown}
        >
          {secondsRemaining !== null
            ? `${secondsRemaining} seconds`
            : 'Soon'}
        </div>
      </div>
      <div className="notification-actions">
        <button
          className="action-btn primary"
          data-testid={testIds.preBreakTakeBreakButton}
          onClick={handleTakeBreak}
        >
          Take Break Now
        </button>
        <button
          className="action-btn"
          data-testid={testIds.preBreakSkipButton}
          onClick={handleSkip}
        >
          Skip
        </button>
      </div>
    </div>
  );
}
