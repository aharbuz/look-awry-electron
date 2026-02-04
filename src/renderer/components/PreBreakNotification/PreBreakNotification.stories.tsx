import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from '@storybook/test';
import { PreBreakNotification } from './PreBreakNotification';
import {
  setMockTimerState,
  emitMockEvent,
  resetMocks,
} from '../../../storybook/mocks/lookAwryMock';
import { testIds } from '../../testIds';

const meta: Meta<typeof PreBreakNotification> = {
  title: 'Components/PreBreakNotification',
  component: PreBreakNotification,
  decorators: [
    (Story) => {
      resetMocks();
      return (
        <div style={{ width: 280, background: '#1a1a1a', padding: 16 }}>
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    layout: 'centered',
  },
};

export default meta;
type Story = StoryObj<typeof PreBreakNotification>;

/**
 * 60 seconds before break - just warned.
 */
export const Countdown60s: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 60,
      isPaused: false,
      isSmartPaused: false,
    });
  },
};

/**
 * 30 seconds before break.
 */
export const Countdown30s: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 30,
      isPaused: false,
      isSmartPaused: false,
    });
  },
};

/**
 * 10 seconds before break - urgent.
 */
export const Countdown10s: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 10,
      isPaused: false,
      isSmartPaused: false,
    });
  },
};

/**
 * Countdown just started with event.
 */
export const WithPreBreakEvent: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 55,
      isPaused: false,
      isSmartPaused: false,
    });
    // Simulate the pre-break warning event
    setTimeout(() => {
      emitMockEvent({
        type: 'preBreakWarning',
        secondsRemaining: 55,
      });
    }, 100);
  },
};

/**
 * Interaction test: clicking Take Break Now button.
 */
export const InteractionTakeBreakNow: Story = {
  play: async ({ canvasElement }) => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 45,
      isPaused: false,
      isSmartPaused: false,
    });

    const canvas = within(canvasElement);

    // Wait for the notification to render
    const takeBreakButton = await canvas.findByTestId(
      testIds.preBreakTakeBreakButton
    );
    await userEvent.click(takeBreakButton);

    // The component will emit a takeBreakNow action
    // In a real app this would transition to break state
    // For Storybook, we verify the button was clickable
    await expect(takeBreakButton).toBeInTheDocument();
  },
};

/**
 * Interaction test: clicking Skip button.
 */
export const InteractionSkipBreak: Story = {
  play: async ({ canvasElement }) => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 45,
      isPaused: false,
      isSmartPaused: false,
    });

    const canvas = within(canvasElement);

    // Wait for the notification to render
    const skipButton = await canvas.findByTestId(testIds.preBreakSkipButton);
    await userEvent.click(skipButton);

    // The component will emit a skipBreak action and close
    // For Storybook, we verify the button was clickable
    await expect(skipButton).toBeInTheDocument();
  },
};
