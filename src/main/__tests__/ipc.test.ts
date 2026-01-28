import { IpcChannels } from '../ipc';

describe('IpcChannels', () => {
  describe('channel name constants', () => {
    it('should define timer state update channel', () => {
      expect(IpcChannels.TIMER_STATE_UPDATE).toBe('timer:state-update');
    });

    it('should define timer event channel', () => {
      expect(IpcChannels.TIMER_EVENT).toBe('timer:event');
    });

    it('should define timer control channels', () => {
      expect(IpcChannels.TIMER_PAUSE).toBe('timer:pause');
      expect(IpcChannels.TIMER_RESUME).toBe('timer:resume');
      expect(IpcChannels.TIMER_TAKE_BREAK_NOW).toBe('timer:take-break-now');
      expect(IpcChannels.TIMER_SKIP_BREAK).toBe('timer:skip-break');
      expect(IpcChannels.TIMER_END_BREAK_EARLY).toBe('timer:end-break-early');
      expect(IpcChannels.TIMER_GET_STATE).toBe('timer:get-state');
    });

    it('should define settings channels', () => {
      expect(IpcChannels.SETTINGS_GET).toBe('settings:get');
      expect(IpcChannels.SETTINGS_UPDATE).toBe('settings:update');
      expect(IpcChannels.SETTINGS_UPDATE_PRESET).toBe('settings:update-preset');
      expect(IpcChannels.SETTINGS_UPDATE_CUSTOM_WORK).toBe('settings:update-custom-work');
      expect(IpcChannels.SETTINGS_UPDATE_CUSTOM_BREAK).toBe('settings:update-custom-break');
      expect(IpcChannels.SETTINGS_UPDATE_SMART_PAUSE).toBe('settings:update-smart-pause');
      expect(IpcChannels.SETTINGS_UPDATE_LAUNCH_AT_LOGIN).toBe('settings:update-launch-at-login');
    });

    it('should define window control channels', () => {
      expect(IpcChannels.WINDOW_CLOSE).toBe('window:close');
      expect(IpcChannels.WINDOW_OPEN_SETTINGS).toBe('window:open-settings');
    });

    it('should have all channels as unique values', () => {
      const channels = Object.values(IpcChannels);
      const uniqueChannels = new Set(channels);
      expect(uniqueChannels.size).toBe(channels.length);
    });

    it('should use consistent naming convention', () => {
      const channels = Object.values(IpcChannels);
      // All channels should follow the pattern "namespace:action"
      for (const channel of channels) {
        expect(channel).toMatch(/^[a-z]+:[a-z-]+$/);
      }
    });
  });
});
