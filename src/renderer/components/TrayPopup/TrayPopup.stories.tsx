import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from '@storybook/test';
import { TrayPopup } from './TrayPopup';
import {
  setMockTimerState,
  resetMocks,
} from '../../../storybook/mocks/lookAwryMock';
import { testIds } from '../../testIds';

interface TrayPopupArgs {
  phase: string;
  remainingSeconds: number;
  isPaused: boolean;
  isSmartPaused: boolean;
}

const meta: Meta<TrayPopupArgs> = {
  title: 'Components/TrayPopup',
  component: TrayPopup,
  argTypes: {
    phase: {
      control: 'select',
      options: ['working', 'inBreak'],
      description: 'Current timer phase',
    },
    remainingSeconds: {
      control: { type: 'range', min: 0, max: 1500, step: 1 },
      description: 'Seconds remaining in current phase',
    },
    isPaused: {
      control: 'boolean',
      description: 'Whether timer is manually paused',
    },
    isSmartPaused: {
      control: 'boolean',
      description: 'Whether timer is auto-paused (user stepped away)',
    },
  },
  args: {
    phase: 'working',
    remainingSeconds: 1140,
    isPaused: false,
    isSmartPaused: false,
  },
  decorators: [
    (Story, context) => {
      resetMocks();
      setMockTimerState({
        phase: context.args.phase as string,
        remainingSeconds: context.args.remainingSeconds as number,
        isPaused: context.args.isPaused as boolean,
        isSmartPaused: context.args.isSmartPaused as boolean,
      });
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
type Story = StoryObj<TrayPopupArgs>;

/**
 * Default working state - user is in a work session.
 */
export const Working: Story = {};

/**
 * Paused state - user manually paused the timer.
 */
export const Paused: Story = {
  args: {
    remainingSeconds: 900,
    isPaused: true,
  },
};

/**
 * Smart paused state - timer auto-paused when user stepped away.
 */
export const SmartPaused: Story = {
  args: {
    remainingSeconds: 600,
    isSmartPaused: true,
  },
};

/**
 * On break state - user is taking a break.
 */
export const OnBreak: Story = {
  args: {
    phase: 'inBreak',
    remainingSeconds: 15,
  },
};

/**
 * Loading state - initial render before state is fetched.
 */
export const Loading: Story = {
  // Override decorator to skip mock state setup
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
};

/**
 * Interaction test: clicking Pause button.
 */
export const InteractionPause: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pauseButton = await canvas.findByTestId(testIds.pauseButton);
    await userEvent.click(pauseButton);
    const resumeButton = await canvas.findByTestId(testIds.resumeButton);
    await expect(resumeButton).toBeInTheDocument();
  },
};

/**
 * Interaction test: clicking Resume button.
 */
export const InteractionResume: Story = {
  args: {
    remainingSeconds: 900,
    isPaused: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const resumeButton = await canvas.findByTestId(testIds.resumeButton);
    await userEvent.click(resumeButton);
    const pauseButton = await canvas.findByTestId(testIds.pauseButton);
    await expect(pauseButton).toBeInTheDocument();
  },
};

/**
 * Interaction test: clicking Take Break Now button.
 */
export const InteractionTakeBreak: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const takeBreakButton = await canvas.findByTestId(testIds.takeBreakButton);
    await userEvent.click(takeBreakButton);
    const skipBreakButton = await canvas.findByTestId(testIds.skipBreakButton);
    await expect(skipBreakButton).toBeInTheDocument();
  },
};
