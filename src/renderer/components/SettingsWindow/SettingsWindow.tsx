import { useEffect, useState } from 'react';
import { testIds } from '../../testIds';
import type { Settings } from '../../../preload';
import './SettingsWindow.css';

const PRESETS = [
  { id: '20-20-20', label: '20-20-20', description: '20 min work, 20 sec break' },
  { id: 'pomodoro', label: 'Pomodoro', description: '25 min work, 5 min break' },
  { id: 'custom', label: 'Custom', description: 'Set your own times' },
];

export function SettingsWindow() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [customWork, setCustomWork] = useState('');
  const [customBreak, setCustomBreak] = useState('');

  useEffect(() => {
    window.lookAwry.settings.get().then((s) => {
      setSettings(s);
      setCustomWork(s.customWorkDurationMinutes.toString());
      setCustomBreak(s.customBreakDurationSeconds.toString());
    });
  }, []);

  if (!settings) {
    return (
      <div className="settings-window" data-testid={testIds.settingsWindow}>
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const handlePresetChange = async (preset: string) => {
    const previousPreset = settings.breakPreset;
    // Optimistically update UI
    setSettings({ ...settings, breakPreset: preset });

    const result = await window.lookAwry.settings.updateWithConfirm({ breakPreset: preset });
    if (!result.applied) {
      // Revert UI if cancelled
      setSettings({ ...settings, breakPreset: previousPreset });
    }
  };

  const handleCustomWorkChange = (value: string) => {
    setCustomWork(value);
    const minutes = parseInt(value, 10);
    if (!isNaN(minutes) && minutes > 0) {
      setSettings({ ...settings, customWorkDurationMinutes: minutes });
    }
  };

  const handleCustomWorkBlur = async () => {
    const minutes = parseInt(customWork, 10);
    if (!isNaN(minutes) && minutes > 0 && minutes !== settings.customWorkDurationMinutes) {
      const previousMinutes = settings.customWorkDurationMinutes;
      const result = await window.lookAwry.settings.updateWithConfirm({ customWorkDurationMinutes: minutes });
      if (!result.applied) {
        // Revert UI if cancelled
        setCustomWork(previousMinutes.toString());
        setSettings({ ...settings, customWorkDurationMinutes: previousMinutes });
      }
    }
  };

  const handleCustomBreakChange = (value: string) => {
    setCustomBreak(value);
    const seconds = parseInt(value, 10);
    if (!isNaN(seconds) && seconds > 0) {
      setSettings({ ...settings, customBreakDurationSeconds: seconds });
    }
  };

  const handleCustomBreakBlur = async () => {
    const seconds = parseInt(customBreak, 10);
    if (!isNaN(seconds) && seconds > 0 && seconds !== settings.customBreakDurationSeconds) {
      const previousSeconds = settings.customBreakDurationSeconds;
      const result = await window.lookAwry.settings.updateWithConfirm({ customBreakDurationSeconds: seconds });
      if (!result.applied) {
        // Revert UI if cancelled
        setCustomBreak(previousSeconds.toString());
        setSettings({ ...settings, customBreakDurationSeconds: previousSeconds });
      }
    }
  };

  const handleSmartPauseToggle = () => {
    const newValue = !settings.smartPauseEnabled;
    window.lookAwry.settings.updateSmartPause(newValue);
    setSettings({ ...settings, smartPauseEnabled: newValue });
  };

  const handleLaunchAtLoginToggle = () => {
    const newValue = !settings.launchAtLogin;
    window.lookAwry.settings.updateLaunchAtLogin(newValue);
    setSettings({ ...settings, launchAtLogin: newValue });
  };

  const handleClose = () => {
    window.lookAwry.window.close();
  };

  const isCustomPreset = settings.breakPreset === 'custom';

  return (
    <div className="settings-window" data-testid={testIds.settingsWindow}>
      <header className="settings-header">
        <h1>Settings</h1>
        <button
          className="close-btn"
          data-testid={testIds.closeSettingsButton}
          onClick={handleClose}
          aria-label="Close settings"
        >
          &times;
        </button>
      </header>

      <section className="settings-section">
        <h2>Break Schedule</h2>
        <div className="preset-picker" data-testid={testIds.presetPicker}>
          {PRESETS.map((preset) => (
            <label
              key={preset.id}
              className={`preset-option ${settings.breakPreset === preset.id ? 'selected' : ''}`}
              data-testid={`preset-option-${preset.id.replace(/-/g, '')}`}
            >
              <input
                type="radio"
                name="preset"
                value={preset.id}
                checked={settings.breakPreset === preset.id}
                onChange={() => handlePresetChange(preset.id)}
              />
              <span className="preset-label">{preset.label}</span>
              <span className="preset-description">{preset.description}</span>
            </label>
          ))}
        </div>
      </section>

      {isCustomPreset && (
        <section className="settings-section">
          <h2>Custom Duration</h2>
          <div className="custom-inputs">
            <div className="input-group">
              <label htmlFor="custom-work">Work duration</label>
              <div className="input-with-unit">
                <input
                  id="custom-work"
                  type="number"
                  min="1"
                  max="120"
                  value={customWork}
                  onChange={(e) => handleCustomWorkChange(e.target.value)}
                  onBlur={handleCustomWorkBlur}
                  data-testid={testIds.customWorkInput}
                />
                <span className="unit">minutes</span>
              </div>
            </div>
            <div className="input-group">
              <label htmlFor="custom-break">Break duration</label>
              <div className="input-with-unit">
                <input
                  id="custom-break"
                  type="number"
                  min="5"
                  max="600"
                  value={customBreak}
                  onChange={(e) => handleCustomBreakChange(e.target.value)}
                  onBlur={handleCustomBreakBlur}
                  data-testid={testIds.customBreakInput}
                />
                <span className="unit">seconds</span>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="settings-section">
        <h2>Options</h2>
        <div className="toggle-group">
          <label className="toggle-option">
            <span className="toggle-label">
              <span className="toggle-title">Smart Pause</span>
              <span className="toggle-description">
                Pause timer when you step away
              </span>
            </span>
            <button
              className={`toggle ${settings.smartPauseEnabled ? 'on' : ''}`}
              data-testid={testIds.smartPauseToggle}
              onClick={handleSmartPauseToggle}
              role="switch"
              aria-checked={settings.smartPauseEnabled}
            >
              <span className="toggle-track" />
              <span className="toggle-thumb" />
            </button>
          </label>

          <label className="toggle-option">
            <span className="toggle-label">
              <span className="toggle-title">Launch at Login</span>
              <span className="toggle-description">
                Start automatically when you log in
              </span>
            </span>
            <button
              className={`toggle ${settings.launchAtLogin ? 'on' : ''}`}
              data-testid={testIds.launchAtLoginToggle}
              onClick={handleLaunchAtLoginToggle}
              role="switch"
              aria-checked={settings.launchAtLogin}
            >
              <span className="toggle-track" />
              <span className="toggle-thumb" />
            </button>
          </label>
        </div>
      </section>
    </div>
  );
}
