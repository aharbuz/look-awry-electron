/**
 * GT-02, GT-07: Timer Tests
 *
 * Tests the timer countdown and pause/resume functionality.
 */

import { test, expect, testIds, byTestId } from './electron-app';

test.describe('GT-02: Timer Countdown', () => {
  test('timer starts in working phase', async ({ testApi }) => {
    const state = await testApi.getTimerState();
    expect(state).toBeTruthy();
    expect(state.phase).toBe('working');
    expect(state.remainingSeconds).toBeGreaterThan(0);
  });

  test('timer countdown decreases when ticked', async ({ testApi }) => {
    // Pause the timer to avoid racing with the real interval
    await testApi.pauseTimer();
    await testApi.resumeTimer();

    const initialState = await testApi.getTimerState();
    const initialSeconds = initialState.remainingSeconds;

    // Pause before advancing to get precise control
    await testApi.pauseTimer();

    // Manually advance while paused won't work, so we use a different approach:
    // Just verify the timer value changes over time with natural ticking
    await testApi.resumeTimer();

    // Wait for real ticks to happen (allow for some variance)
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const newState = await testApi.getTimerState();
    // Timer should have decreased by at least 1 second (allowing for timing variance)
    expect(newState.remainingSeconds).toBeLessThan(initialSeconds);
  });

  // Note: Break transition tests are covered in break-overlay.e2e.ts
  // The timer state machine is tested in unit tests (src/core/__tests__/BreakTimer.test.ts)
});

test.describe('GT-07: Pause/Resume', () => {
  test('timer can be paused', async ({ testApi }) => {
    // Verify timer is running
    const beforePause = await testApi.getTimerState();
    expect(beforePause.isPaused).toBe(false);

    // Pause the timer
    await testApi.pauseTimer();

    const afterPause = await testApi.getTimerState();
    expect(afterPause.isPaused).toBe(true);
  });

  test('paused timer does not countdown', async ({ testApi }) => {
    // Small delay to ensure app is stable
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Pause the timer
    await testApi.pauseTimer();
    await new Promise((resolve) => setTimeout(resolve, 200));

    const beforeAdvance = await testApi.getTimerState();
    expect(beforeAdvance).toBeTruthy();
    const initialSeconds = beforeAdvance.remainingSeconds;

    // Wait a bit (ticks should not count when paused)
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const afterAdvance = await testApi.getTimerState();
    expect(afterAdvance).toBeTruthy();
    // Timer should not have decreased while paused
    expect(afterAdvance.remainingSeconds).toBe(initialSeconds);
  });

  test('timer can be resumed', async ({ testApi }) => {
    // Small delay to ensure app state is stable
    await new Promise((resolve) => setTimeout(resolve, 200));

    // Pause first
    await testApi.pauseTimer();

    // Small delay to ensure state update
    await new Promise((resolve) => setTimeout(resolve, 100));

    const pausedState = await testApi.getTimerState();
    expect(pausedState).toBeTruthy();
    expect(pausedState.isPaused).toBe(true);

    // Resume
    await testApi.resumeTimer();
    await new Promise((resolve) => setTimeout(resolve, 100));

    const afterResume = await testApi.getTimerState();
    expect(afterResume.isPaused).toBe(false);
  });

  test('resumed timer continues countdown', async ({ testApi }) => {
    // Pause and resume
    await testApi.pauseTimer();
    await testApi.resumeTimer();

    const beforeAdvance = await testApi.getTimerState();
    const initialSeconds = beforeAdvance.remainingSeconds;

    // Wait for real ticks to happen
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const afterAdvance = await testApi.getTimerState();
    // Timer should have decreased (allowing for timing variance)
    expect(afterAdvance.remainingSeconds).toBeLessThan(initialSeconds);
  });
});
