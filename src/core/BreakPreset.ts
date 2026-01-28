/**
 * Represents predefined break timing configurations
 */
export enum BreakPreset {
  TwentyTwentyTwenty = '20-20-20',
  Pomodoro = 'pomodoro',
  Custom = 'custom',
}

export interface PresetInfo {
  displayName: string;
  description: string;
  workDurationMinutes: number;
  breakDurationSeconds: number;
}

const presetInfoMap: Record<BreakPreset, PresetInfo> = {
  [BreakPreset.TwentyTwentyTwenty]: {
    displayName: '20-20-20 Rule',
    description: 'Every 20 minutes, look at something 20 feet away for 20 seconds',
    workDurationMinutes: 20,
    breakDurationSeconds: 20,
  },
  [BreakPreset.Pomodoro]: {
    displayName: 'Pomodoro',
    description: 'Work for 25 minutes, then take a 5-minute break',
    workDurationMinutes: 25,
    breakDurationSeconds: 300, // 5 minutes
  },
  [BreakPreset.Custom]: {
    displayName: 'Custom',
    description: 'Custom work and break durations',
    workDurationMinutes: 20,
    breakDurationSeconds: 20,
  },
};

/**
 * Get display name for a preset
 */
export function getPresetDisplayName(preset: BreakPreset): string {
  return presetInfoMap[preset].displayName;
}

/**
 * Get description for a preset
 */
export function getPresetDescription(preset: BreakPreset): string {
  return presetInfoMap[preset].description;
}

/**
 * Get work duration in minutes for a preset
 */
export function getPresetWorkDurationMinutes(preset: BreakPreset): number {
  return presetInfoMap[preset].workDurationMinutes;
}

/**
 * Get break duration in seconds for a preset
 */
export function getPresetBreakDurationSeconds(preset: BreakPreset): number {
  return presetInfoMap[preset].breakDurationSeconds;
}

/**
 * Get work duration as milliseconds
 */
export function getPresetWorkInterval(preset: BreakPreset): number {
  return presetInfoMap[preset].workDurationMinutes * 60 * 1000;
}

/**
 * Get break duration as milliseconds
 */
export function getPresetBreakInterval(preset: BreakPreset): number {
  return presetInfoMap[preset].breakDurationSeconds * 1000;
}

/**
 * Parse a string to BreakPreset, returns undefined if invalid
 */
export function parseBreakPreset(value: string): BreakPreset | undefined {
  const values = Object.values(BreakPreset);
  if (values.includes(value as BreakPreset)) {
    return value as BreakPreset;
  }
  return undefined;
}

/**
 * Get all preset values
 */
export function getAllPresets(): BreakPreset[] {
  return Object.values(BreakPreset);
}

/**
 * Get CLI-friendly description of a preset
 */
export function getPresetCliDescription(preset: BreakPreset): string {
  const info = presetInfoMap[preset];
  return `Preset: ${info.displayName}
Work Duration: ${info.workDurationMinutes} minutes
Break Duration: ${info.breakDurationSeconds} seconds
Description: ${info.description}`;
}
