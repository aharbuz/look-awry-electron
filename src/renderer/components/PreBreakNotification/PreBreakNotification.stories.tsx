import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from '@storybook/test';
import { PreBreakNotification } from './PreBreakNotification';
import {
  setMockTimerState,
  emitMockEvent,
  resetMocks,
} from '../../../storybook/mocks/lookAwryMock';
import { testIds } from '../../testIds';

interface PreBreakArgs {
  remainingSeconds: number;
}

const meta: Meta<PreBreakArgs> = {
  title: 'Components/PreBreakNotification',
  component: PreBreakNotification,
  argTypes: {
    remainingSeconds: {
      control: { type: 'range', min: 1, max: 60, step: 1 },
      description: 'Seconds until break starts',
    },
  },
  args: {
    remainingSeconds: 60,
  },
  decorators: [
    (Story, context) => {
      resetMocks();
      setMockTimerState({
        phase: 'working',
        remainingSeconds: context.args.remainingSeconds as number,
        isPaused: false,
        isSmartPaused: false,
      });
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
type Story = StoryObj<PreBreakArgs>;

/**
 * 60 seconds before break - just warned.
 */
export const Countdown60s: Story = {};

/**
 * 30 seconds before break.
 */
export const Countdown30s: Story = {
  args: { remainingSeconds: 30 },
};

/**
 * 10 seconds before break - urgent.
 */
export const Countdown10s: Story = {
  args: { remainingSeconds: 10 },
};

/**
 * Countdown just started with event.
 */
export const WithPreBreakEvent: Story = {
  args: { remainingSeconds: 55 },
  play: async () => {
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
  args: { remainingSeconds: 45 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const takeBreakButton = await canvas.findByTestId(
      testIds.preBreakTakeBreakButton
    );
    await userEvent.click(takeBreakButton);
    await expect(takeBreakButton).toBeInTheDocument();
  },
};

/**
 * Interaction test: clicking Skip button.
 */
export const InteractionSkipBreak: Story = {
  args: { remainingSeconds: 45 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const skipButton = await canvas.findByTestId(testIds.preBreakSkipButton);
    await userEvent.click(skipButton);
    await expect(skipButton).toBeInTheDocument();
  },
};
