import {
  BreakPreset,
  getPresetDisplayName,
  getPresetDescription,
  getPresetWorkDurationMinutes,
  getPresetBreakDurationSeconds,
  getPresetWorkInterval,
  getPresetBreakInterval,
  parseBreakPreset,
  getAllPresets,
  getPresetCliDescription,
} from '../BreakPreset';

describe('BreakPreset', () => {
  describe('enum values', () => {
    it('has correct raw values', () => {
      expect(BreakPreset.TwentyTwentyTwenty).toBe('20-20-20');
      expect(BreakPreset.Pomodoro).toBe('pomodoro');
      expect(BreakPreset.Custom).toBe('custom');
    });
  });

  describe('getPresetDisplayName', () => {
    it('returns correct display name for 20-20-20', () => {
      expect(getPresetDisplayName(BreakPreset.TwentyTwentyTwenty)).toBe(
        '20-20-20 Rule'
      );
    });

    it('returns correct display name for Pomodoro', () => {
      expect(getPresetDisplayName(BreakPreset.Pomodoro)).toBe('Pomodoro');
    });

    it('returns correct display name for Custom', () => {
      expect(getPresetDisplayName(BreakPreset.Custom)).toBe('Custom');
    });
  });

  describe('getPresetDescription', () => {
    it('returns description for 20-20-20', () => {
      const description = getPresetDescription(BreakPreset.TwentyTwentyTwenty);
      expect(description).toContain('20 minutes');
      expect(description).toContain('20 feet');
      expect(description).toContain('20 seconds');
    });

    it('returns description for Pomodoro', () => {
      const description = getPresetDescription(BreakPreset.Pomodoro);
      expect(description).toContain('25 minutes');
      expect(description).toContain('5-minute break');
    });

    it('returns description for Custom', () => {
      const description = getPresetDescription(BreakPreset.Custom);
      expect(description).toContain('Custom');
    });
  });

  describe('getPresetWorkDurationMinutes', () => {
    it('returns 20 for 20-20-20', () => {
      expect(getPresetWorkDurationMinutes(BreakPreset.TwentyTwentyTwenty)).toBe(
        20
      );
    });

    it('returns 25 for Pomodoro', () => {
      expect(getPresetWorkDurationMinutes(BreakPreset.Pomodoro)).toBe(25);
    });

    it('returns 20 for Custom (default)', () => {
      expect(getPresetWorkDurationMinutes(BreakPreset.Custom)).toBe(20);
    });
  });

  describe('getPresetBreakDurationSeconds', () => {
    it('returns 20 for 20-20-20', () => {
      expect(getPresetBreakDurationSeconds(BreakPreset.TwentyTwentyTwenty)).toBe(
        20
      );
    });

    it('returns 300 (5 min) for Pomodoro', () => {
      expect(getPresetBreakDurationSeconds(BreakPreset.Pomodoro)).toBe(300);
    });

    it('returns 20 for Custom (default)', () => {
      expect(getPresetBreakDurationSeconds(BreakPreset.Custom)).toBe(20);
    });
  });

  describe('getPresetWorkInterval', () => {
    it('returns milliseconds for 20-20-20', () => {
      expect(getPresetWorkInterval(BreakPreset.TwentyTwentyTwenty)).toBe(
        20 * 60 * 1000
      );
    });

    it('returns milliseconds for Pomodoro', () => {
      expect(getPresetWorkInterval(BreakPreset.Pomodoro)).toBe(25 * 60 * 1000);
    });
  });

  describe('getPresetBreakInterval', () => {
    it('returns milliseconds for 20-20-20', () => {
      expect(getPresetBreakInterval(BreakPreset.TwentyTwentyTwenty)).toBe(
        20 * 1000
      );
    });

    it('returns milliseconds for Pomodoro', () => {
      expect(getPresetBreakInterval(BreakPreset.Pomodoro)).toBe(300 * 1000);
    });
  });

  describe('parseBreakPreset', () => {
    it('parses valid 20-20-20 string', () => {
      expect(parseBreakPreset('20-20-20')).toBe(BreakPreset.TwentyTwentyTwenty);
    });

    it('parses valid pomodoro string', () => {
      expect(parseBreakPreset('pomodoro')).toBe(BreakPreset.Pomodoro);
    });

    it('parses valid custom string', () => {
      expect(parseBreakPreset('custom')).toBe(BreakPreset.Custom);
    });

    it('returns undefined for invalid string', () => {
      expect(parseBreakPreset('invalid')).toBeUndefined();
    });

    it('returns undefined for empty string', () => {
      expect(parseBreakPreset('')).toBeUndefined();
    });
  });

  describe('getAllPresets', () => {
    it('returns all three presets', () => {
      const presets = getAllPresets();
      expect(presets).toHaveLength(3);
      expect(presets).toContain(BreakPreset.TwentyTwentyTwenty);
      expect(presets).toContain(BreakPreset.Pomodoro);
      expect(presets).toContain(BreakPreset.Custom);
    });
  });

  describe('getPresetCliDescription', () => {
    it('includes all relevant info for 20-20-20', () => {
      const desc = getPresetCliDescription(BreakPreset.TwentyTwentyTwenty);
      expect(desc).toContain('20-20-20 Rule');
      expect(desc).toContain('20 minutes');
      expect(desc).toContain('20 seconds');
    });

    it('includes all relevant info for Pomodoro', () => {
      const desc = getPresetCliDescription(BreakPreset.Pomodoro);
      expect(desc).toContain('Pomodoro');
      expect(desc).toContain('25 minutes');
      expect(desc).toContain('300 seconds');
    });
  });
});
