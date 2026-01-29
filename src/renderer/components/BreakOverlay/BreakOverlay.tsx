import { useEffect, useState } from 'react';
import { testIds } from '../../testIds';
import type { SerializedTimerState } from '../../../preload';
import './BreakOverlay.css';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins > 0) {
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
  return `${secs}`;
}

const BREAK_MESSAGES = [
  'Look at something 20 feet away',
  'Rest your eyes',
  'Take a deep breath',
  'Stretch your neck',
  'Blink slowly a few times',
];

export function BreakOverlay() {
  const [state, setState] = useState<SerializedTimerState | null>(null);
  const [message] = useState(() =>
    BREAK_MESSAGES[Math.floor(Math.random() * BREAK_MESSAGES.length)]
  );

  useEffect(() => {
    window.lookAwry.timer.getState().then(setState);
    const unsubscribe = window.lookAwry.timer.onStateUpdate(setState);
    return unsubscribe;
  }, []);

  const handleEndBreak = () => {
    window.lookAwry.timer.endBreakEarly();
  };

  if (!state || state.phase !== 'inBreak') {
    return null;
  }

  return (
    <div className="break-overlay" data-testid={testIds.breakOverlay}>
      <div className="break-content">
        <div className="break-countdown" data-testid={testIds.breakCountdown}>
          {formatTime(state.remainingSeconds)}
        </div>
        <div className="break-message" data-testid={testIds.breakMessage}>
          {message}
        </div>
        <button
          className="end-break-btn"
          data-testid={testIds.endBreakButton}
          onClick={handleEndBreak}
        >
          End Break Early
        </button>
      </div>
    </div>
  );
}
