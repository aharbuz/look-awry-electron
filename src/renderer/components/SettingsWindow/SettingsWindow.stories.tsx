import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from '@storybook/test';
import { SettingsWindow } from './SettingsWindow';
import { setMockSettings, resetMocks } from '../../../storybook/mocks/lookAwryMock';
import { testIds } from '../../testIds';

interface SettingsWindowArgs {
  breakPreset: string;
  smartPauseEnabled: boolean;
  launchAtLogin: boolean;
  customWorkDurationMinutes: number;
  customBreakDurationSeconds: number;
}

const meta: Meta<SettingsWindowArgs> = {
  title: 'Components/SettingsWindow',
  component: SettingsWindow,
  argTypes: {
    breakPreset: {
      control: 'select',
      options: ['20-20-20', 'pomodoro', 'custom'],
      description: 'Active break schedule preset',
    },
    smartPauseEnabled: {
      control: 'boolean',
      description: 'Auto-pause when user steps away',
    },
    launchAtLogin: {
      control: 'boolean',
      description: 'Start app automatically on login',
    },
    customWorkDurationMinutes: {
      control: { type: 'number', min: 1, max: 120 },
      description: 'Custom work duration (minutes)',
      if: { arg: 'breakPreset', eq: 'custom' },
    },
    customBreakDurationSeconds: {
      control: { type: 'number', min: 5, max: 600 },
      description: 'Custom break duration (seconds)',
      if: { arg: 'breakPreset', eq: 'custom' },
    },
  },
  args: {
    breakPreset: '20-20-20',
    smartPauseEnabled: true,
    launchAtLogin: false,
    customWorkDurationMinutes: 20,
    customBreakDurationSeconds: 20,
  },
  decorators: [
    (Story, context) => {
      resetMocks();
      setMockSettings({
        breakPreset: context.args.breakPreset as string,
        smartPauseEnabled: context.args.smartPauseEnabled as boolean,
        launchAtLogin: context.args.launchAtLogin as boolean,
        customWorkDurationMinutes: context.args.customWorkDurationMinutes as number,
        customBreakDurationSeconds: context.args.customBreakDurationSeconds as number,
      });
      return (
        <div style={{ width: 320, background: '#1a1a1a' }}>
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
type Story = StoryObj<SettingsWindowArgs>;

/**
 * Default 20-20-20 preset selected.
 */
export const Preset202020: Story = {};

/**
 * Pomodoro preset selected.
 */
export const PresetPomodoro: Story = {
  args: {
    breakPreset: 'pomodoro',
    customWorkDurationMinutes: 25,
    customBreakDurationSeconds: 300,
  },
};

/**
 * Custom preset selected - shows custom duration inputs.
 */
export const PresetCustom: Story = {
  args: {
    breakPreset: 'custom',
    customWorkDurationMinutes: 30,
    customBreakDurationSeconds: 45,
    smartPauseEnabled: false,
    launchAtLogin: true,
  },
};

/**
 * All toggles enabled.
 */
export const TogglesOn: Story = {
  args: {
    smartPauseEnabled: true,
    launchAtLogin: true,
  },
};

/**
 * All toggles disabled.
 */
export const TogglesOff: Story = {
  args: {
    smartPauseEnabled: false,
    launchAtLogin: false,
  },
};

/**
 * Interaction test: selecting Pomodoro preset.
 */
export const InteractionSelectPreset: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByTestId(testIds.settingsWindow);
    const pomodoroPreset = await canvas.findByTestId(testIds.presetOptionPomodoro);
    await userEvent.click(pomodoroPreset);
    await expect(pomodoroPreset).toHaveClass('selected');
  },
};

/**
 * Interaction test: toggling Smart Pause.
 */
export const InteractionToggleSmartPause: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByTestId(testIds.settingsWindow);
    const smartPauseToggle = await canvas.findByTestId(testIds.smartPauseToggle);
    await expect(smartPauseToggle).toHaveClass('on');
    await userEvent.click(smartPauseToggle);
    await expect(smartPauseToggle).not.toHaveClass('on');
  },
};
