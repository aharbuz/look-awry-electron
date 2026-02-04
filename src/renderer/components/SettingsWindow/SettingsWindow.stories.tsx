import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from '@storybook/test';
import { SettingsWindow } from './SettingsWindow';
import { setMockSettings, resetMocks } from '../../../storybook/mocks/lookAwryMock';
import { testIds } from '../../testIds';

const meta: Meta<typeof SettingsWindow> = {
  title: 'Components/SettingsWindow',
  component: SettingsWindow,
  decorators: [
    (Story) => {
      resetMocks();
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
type Story = StoryObj<typeof SettingsWindow>;

/**
 * Default 20-20-20 preset selected.
 */
export const Preset202020: Story = {
  play: async () => {
    setMockSettings({
      breakPreset: '20-20-20',
      customWorkDurationMinutes: 20,
      customBreakDurationSeconds: 20,
      smartPauseEnabled: true,
      launchAtLogin: false,
    });
  },
};

/**
 * Pomodoro preset selected.
 */
export const PresetPomodoro: Story = {
  play: async () => {
    setMockSettings({
      breakPreset: 'pomodoro',
      customWorkDurationMinutes: 25,
      customBreakDurationSeconds: 300,
      smartPauseEnabled: true,
      launchAtLogin: false,
    });
  },
};

/**
 * Custom preset selected - shows custom duration inputs.
 */
export const PresetCustom: Story = {
  play: async () => {
    setMockSettings({
      breakPreset: 'custom',
      customWorkDurationMinutes: 30,
      customBreakDurationSeconds: 45,
      smartPauseEnabled: false,
      launchAtLogin: true,
    });
  },
};

/**
 * All toggles enabled.
 */
export const TogglesOn: Story = {
  play: async () => {
    setMockSettings({
      breakPreset: '20-20-20',
      smartPauseEnabled: true,
      launchAtLogin: true,
    });
  },
};

/**
 * All toggles disabled.
 */
export const TogglesOff: Story = {
  play: async () => {
    setMockSettings({
      breakPreset: '20-20-20',
      smartPauseEnabled: false,
      launchAtLogin: false,
    });
  },
};

/**
 * Interaction test: selecting Pomodoro preset.
 */
export const InteractionSelectPreset: Story = {
  play: async ({ canvasElement }) => {
    setMockSettings({
      breakPreset: '20-20-20',
      smartPauseEnabled: true,
      launchAtLogin: false,
    });

    const canvas = within(canvasElement);

    // Wait for the settings window to render
    await canvas.findByTestId(testIds.settingsWindow);

    // Click the Pomodoro preset
    const pomodoroPreset = await canvas.findByTestId(testIds.presetOptionPomodoro);
    await userEvent.click(pomodoroPreset);

    // Verify the preset is now selected (has selected class)
    await expect(pomodoroPreset).toHaveClass('selected');
  },
};

/**
 * Interaction test: toggling Smart Pause.
 */
export const InteractionToggleSmartPause: Story = {
  play: async ({ canvasElement }) => {
    setMockSettings({
      breakPreset: '20-20-20',
      smartPauseEnabled: true,
      launchAtLogin: false,
    });

    const canvas = within(canvasElement);

    // Wait for settings to load
    await canvas.findByTestId(testIds.settingsWindow);

    // Find and click the smart pause toggle
    const smartPauseToggle = await canvas.findByTestId(testIds.smartPauseToggle);

    // Should be 'on' initially
    await expect(smartPauseToggle).toHaveClass('on');

    await userEvent.click(smartPauseToggle);

    // Should now be off
    await expect(smartPauseToggle).not.toHaveClass('on');
  },
};
