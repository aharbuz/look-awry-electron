import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from '@storybook/test';
import { BreakOverlay } from './BreakOverlay';
import { setMockTimerState, resetMocks } from '../../../storybook/mocks/lookAwryMock';
import { testIds } from '../../testIds';

const meta: Meta<typeof BreakOverlay> = {
  title: 'Components/BreakOverlay',
  component: BreakOverlay,
  decorators: [
    (Story) => {
      resetMocks();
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
type Story = StoryObj<typeof BreakOverlay>;

/**
 * Break just started - full duration remaining.
 */
export const BreakStart: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'inBreak',
      remainingSeconds: 20,
      isPaused: false,
      isSmartPaused: false,
      breakDurationSeconds: 20,
    });
  },
};

/**
 * Midway through a 20-second break.
 */
export const Midway: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'inBreak',
      remainingSeconds: 10,
      isPaused: false,
      isSmartPaused: false,
      breakDurationSeconds: 20,
    });
  },
};

/**
 * Long break (Pomodoro style) - 5 minutes.
 */
export const LongBreak: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'inBreak',
      remainingSeconds: 300,
      isPaused: false,
      isSmartPaused: false,
      breakDurationSeconds: 300,
    });
  },
};

/**
 * Almost done - last few seconds.
 */
export const AlmostDone: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'inBreak',
      remainingSeconds: 3,
      isPaused: false,
      isSmartPaused: false,
      breakDurationSeconds: 20,
    });
  },
};

/**
 * Not in break state - should render nothing.
 */
export const NotInBreak: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 1140,
      isPaused: false,
      isSmartPaused: false,
    });
  },
};

/**
 * Interaction test: clicking End Break Early button.
 */
export const InteractionEndBreakEarly: Story = {
  play: async ({ canvasElement }) => {
    setMockTimerState({
      phase: 'inBreak',
      remainingSeconds: 15,
      isPaused: false,
      isSmartPaused: false,
      breakDurationSeconds: 20,
    });

    const canvas = within(canvasElement);

    // Wait for the overlay to render
    const endBreakButton = await canvas.findByTestId(testIds.endBreakButton);
    await userEvent.click(endBreakButton);

    // After ending break early, the overlay should disappear (returns null)
    // We verify by checking that the break overlay is no longer present
    const overlay = canvas.queryByTestId(testIds.breakOverlay);
    await expect(overlay).not.toBeInTheDocument();
  },
};
