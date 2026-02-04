import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, userEvent, within } from '@storybook/test';
import { TrayPopup } from './TrayPopup';
import {
  setMockTimerState,
  resetMocks,
} from '../../../storybook/mocks/lookAwryMock';
import { testIds } from '../../testIds';

const meta: Meta<typeof TrayPopup> = {
  title: 'Components/TrayPopup',
  component: TrayPopup,
  decorators: [
    (Story) => {
      resetMocks();
      return (
        <div style={{ width: 280, background: '#1a1a1a' }}>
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
type Story = StoryObj<typeof TrayPopup>;

/**
 * Default working state - user is in a work session.
 */
export const Working: Story = {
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
 * Paused state - user manually paused the timer.
 */
export const Paused: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 900,
      isPaused: true,
      isSmartPaused: false,
    });
  },
};

/**
 * Smart paused state - timer auto-paused when user stepped away.
 */
export const SmartPaused: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 600,
      isPaused: false,
      isSmartPaused: true,
    });
  },
};

/**
 * On break state - user is taking a break.
 */
export const OnBreak: Story = {
  play: async () => {
    setMockTimerState({
      phase: 'onBreak',
      remainingSeconds: 15,
      isPaused: false,
      isSmartPaused: false,
      breakDurationSeconds: 20,
    });
  },
};

/**
 * Loading state - initial render before state is fetched.
 */
export const Loading: Story = {
  decorators: [
    (Story) => {
      // Don't initialize mock state to show loading
      return (
        <div style={{ width: 280, background: '#1a1a1a' }}>
          <Story />
        </div>
      );
    },
  ],
};

/**
 * Interaction test: clicking Pause button.
 */
export const InteractionPause: Story = {
  play: async ({ canvasElement }) => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 1140,
      isPaused: false,
      isSmartPaused: false,
    });

    const canvas = within(canvasElement);

    // Wait for the pause button to appear
    const pauseButton = await canvas.findByTestId(testIds.pauseButton);
    await userEvent.click(pauseButton);

    // After clicking pause, the resume button should appear
    const resumeButton = await canvas.findByTestId(testIds.resumeButton);
    await expect(resumeButton).toBeInTheDocument();
  },
};

/**
 * Interaction test: clicking Resume button.
 */
export const InteractionResume: Story = {
  play: async ({ canvasElement }) => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 900,
      isPaused: true,
      isSmartPaused: false,
    });

    const canvas = within(canvasElement);

    // Wait for the resume button to appear
    const resumeButton = await canvas.findByTestId(testIds.resumeButton);
    await userEvent.click(resumeButton);

    // After clicking resume, the pause button should appear
    const pauseButton = await canvas.findByTestId(testIds.pauseButton);
    await expect(pauseButton).toBeInTheDocument();
  },
};

/**
 * Interaction test: clicking Take Break Now button.
 */
export const InteractionTakeBreak: Story = {
  play: async ({ canvasElement }) => {
    setMockTimerState({
      phase: 'working',
      remainingSeconds: 1140,
      isPaused: false,
      isSmartPaused: false,
    });

    const canvas = within(canvasElement);

    // Wait for the take break button
    const takeBreakButton = await canvas.findByTestId(testIds.takeBreakButton);
    await userEvent.click(takeBreakButton);

    // After clicking take break, we should be on break
    const skipBreakButton = await canvas.findByTestId(testIds.skipBreakButton);
    await expect(skipBreakButton).toBeInTheDocument();
  },
};
