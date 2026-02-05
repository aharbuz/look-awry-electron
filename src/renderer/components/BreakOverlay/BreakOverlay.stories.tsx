import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from '@storybook/test';
import { BreakOverlay } from './BreakOverlay';
import { setMockTimerState, resetMocks } from '../../../storybook/mocks/lookAwryMock';
import { testIds } from '../../testIds';

interface BreakOverlayArgs {
  phase: string;
  remainingSeconds: number;
  breakDurationSeconds: number;
}

const meta: Meta<BreakOverlayArgs> = {
  title: 'Components/BreakOverlay',
  component: BreakOverlay,
  argTypes: {
    phase: {
      control: 'select',
      options: ['inBreak', 'working'],
      description: 'Current timer phase (overlay only shows during inBreak)',
    },
    remainingSeconds: {
      control: { type: 'range', min: 0, max: 600, step: 1 },
      description: 'Seconds remaining in break',
    },
    breakDurationSeconds: {
      control: { type: 'number', min: 5, max: 600 },
      description: 'Total break duration in seconds',
    },
  },
  args: {
    phase: 'inBreak',
    remainingSeconds: 20,
    breakDurationSeconds: 20,
  },
  decorators: [
    (Story, context) => {
      resetMocks();
      setMockTimerState({
        phase: context.args.phase as string,
        remainingSeconds: context.args.remainingSeconds as number,
        isPaused: false,
        isSmartPaused: false,
        breakDurationSeconds: context.args.breakDurationSeconds as number,
      });
      return (
        <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<BreakOverlayArgs>;

/**
 * Break just started - full duration remaining.
 */
export const BreakStart: Story = {};

/**
 * Midway through a 20-second break.
 */
export const Midway: Story = {
  args: {
    remainingSeconds: 10,
  },
};

/**
 * Long break (Pomodoro style) - 5 minutes.
 */
export const LongBreak: Story = {
  args: {
    remainingSeconds: 300,
    breakDurationSeconds: 300,
  },
};

/**
 * Almost done - last few seconds.
 */
export const AlmostDone: Story = {
  args: {
    remainingSeconds: 3,
  },
};

/**
 * Not in break state - should render nothing.
 */
export const NotInBreak: Story = {
  args: {
    phase: 'working',
    remainingSeconds: 1140,
  },
};

/**
 * Interaction test: clicking End Break Early button.
 */
export const InteractionEndBreakEarly: Story = {
  args: {
    remainingSeconds: 15,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const endBreakButton = await canvas.findByTestId(testIds.endBreakButton);
    await userEvent.click(endBreakButton);
    const overlay = canvas.queryByTestId(testIds.breakOverlay);
    await expect(overlay).not.toBeInTheDocument();
  },
};
