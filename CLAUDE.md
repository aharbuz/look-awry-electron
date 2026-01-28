# LookAwry Electron - Claude Session Instructions

## Project Overview

LookAwry is a cross-platform menu bar/tray app for eye strain break reminders. This Electron version prioritizes **Playwright testability** - every UI interaction should be automatable.

## Quick Commands

```bash
# Install dependencies
pnpm install

# Run unit tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Type check
pnpm typecheck

# Start Electron app
pnpm start

# Build for distribution
pnpm make
```

## Architecture

```
src/
├── core/                    # Pure TS - no Electron dependencies
│   ├── BreakPreset.ts       # Preset enum (20-20-20, Pomodoro, Custom)
│   ├── TimerState.ts        # State interface + TimerPhase enum
│   ├── TimeSource.ts        # Time abstraction for testing
│   ├── Settings.ts          # Settings + SettingsManager + InMemoryStorage
│   ├── BreakTimer.ts        # Core state machine with event system
│   └── __tests__/           # Jest unit tests (130 tests)
├── main/                    # Electron main process
│   ├── TrayManager.ts       # System tray with countdown display
│   ├── WindowManager.ts     # Window factory (settings, overlay, pre-break)
│   ├── ElectronStorage.ts   # Persistent storage using electron-store
│   ├── ipc.ts               # IPC channel definitions and handlers
│   ├── index.ts             # Module exports
│   └── __tests__/           # Jest unit tests (59 tests)
├── main.ts                  # App entry point & LookAwryApp orchestrator
├── preload.ts               # Context bridge (window.lookAwry API)
└── renderer/                # React UI (TODO)
```

## Key Design Decisions

1. **Core library has no Electron dependencies** - Can be unit tested with Jest
2. **Dependency injection** - `TimeSource`, `SettingsStorage` protocols for mocking
3. **Event-based timer** - `BreakTimer.onEvent()` callback for state changes
4. **data-testid everywhere** - All UI components must have test IDs for Playwright
5. **Security-first windows** - contextIsolation + sandbox + no nodeIntegration
6. **Context bridge API** - Renderer accesses main via `window.lookAwry`

## Patterns to Follow

### Testing with MockTimeSource
```typescript
import { BreakTimer, MockTimeSource, createDefaultSettings } from './core';

const mockTime = new MockTimeSource();
const timer = new BreakTimer(createDefaultSettings(), mockTime);

// Advance time without waiting
mockTime.advance(60); // 60 seconds
timer.tick(); // Process the tick
```

### Testing with InMemoryStorage
```typescript
import { InMemoryStorage, SettingsManager } from './core';

const storage = new InMemoryStorage();
const manager = new SettingsManager(storage);

manager.save({ ...settings });
const loaded = manager.load();
```

### Event Handling
```typescript
timer.onEvent((event) => {
  switch (event.type) {
    case 'tick':
      console.log('Remaining:', event.state.remainingSeconds);
      break;
    case 'preBreakWarning':
      console.log('Break in', event.secondsRemaining, 'seconds');
      break;
    case 'breakStarted':
      showOverlay();
      break;
    case 'breakEnded':
      hideOverlay();
      break;
  }
});
```

### Renderer IPC API (window.lookAwry)
```typescript
// Timer controls
window.lookAwry.timer.pause();
window.lookAwry.timer.resume();
window.lookAwry.timer.takeBreakNow();
window.lookAwry.timer.skipBreak();
window.lookAwry.timer.endBreakEarly();

// Get current state
const state = await window.lookAwry.timer.getState();

// Subscribe to events
const unsubscribe = window.lookAwry.timer.onEvent((event) => {
  console.log(event.type);
});

// Settings
const settings = await window.lookAwry.settings.get();
window.lookAwry.settings.updatePreset('pomodoro');
```

## Test IDs Convention

All UI components MUST use `data-testid` attributes:

```typescript
// renderer/testIds.ts
export const testIds = {
  timerDisplay: 'timer-display',
  pauseButton: 'pause-button',
  resumeButton: 'resume-button',
  takeBreakButton: 'take-break-button',
  skipBreakButton: 'skip-break-button',
  settingsWindow: 'settings-window',
  presetPicker: 'preset-picker',
  breakOverlay: 'break-overlay',
  breakCountdown: 'break-countdown',
  endBreakButton: 'end-break-button',
  preBreakNotification: 'pre-break-notification',
};
```

## Implementation Status

### Phase 1: Core Library ✅
- [x] BreakPreset enum with all presets
- [x] TimerState interface + TimerPhase enum
- [x] TimeSource abstraction (System + Mock)
- [x] Settings + SettingsManager + InMemoryStorage
- [x] BreakTimer state machine with events
- [x] 130 unit tests

### Phase 2: Electron Main Process ✅
- [x] App entry with lifecycle (LookAwryApp class)
- [x] TrayManager with countdown display
- [x] WindowManager for settings/overlay/pre-break
- [x] IPC handlers with context bridge
- [x] ElectronStorage for persistent settings
- [x] 59 unit tests

### Phase 3: React UI Components (TODO)
- [ ] TrayPopup component
- [ ] SettingsWindow component
- [ ] BreakOverlay component
- [ ] PreBreakNotification component

### Phase 4: Playwright E2E Tests (TODO)
- [ ] GT-01: Tray icon visible
- [ ] GT-02: Timer countdown
- [ ] GT-03: Settings window opens
- [ ] GT-04: Preset selection
- [ ] GT-05: Break overlay triggers
- [ ] GT-06: Pre-break notification
- [ ] GT-07: Pause/resume

### Phase 5: Multi-Screen & Polish (TODO)
- [ ] Overlay on all displays (WindowManager already supports this)
- [ ] App icon
- [ ] Launch at login (settings support already added)

### Phase 6: Packaging (TODO)
- [ ] DMG output
- [ ] README documentation
- [ ] GitHub release

## Things to Remember

1. **Run tests frequently** - `pnpm test` should always pass (189 tests)
2. **Type check before commits** - `pnpm typecheck`
3. **Pre-break warning fires at 60 seconds** - Defined in `BreakTimer.PRE_BREAK_WARNING_THRESHOLD`
4. **Use `/frontend-design` skill** for UI components to get polished designs
5. **Package manager is pnpm** - Not npm or yarn
6. **Context bridge is secure** - Renderer only has access to `window.lookAwry` API

## File Locations

| File | Purpose |
|------|---------|
| `PROGRESS.md` | Session log and phase status |
| `CLAUDE.md` | This file - Claude instructions |
| `jest.config.js` | Jest configuration |
| `tsconfig.json` | TypeScript configuration |
| `forge.config.ts` | Electron Forge configuration |
| `src/main.ts` | App entry point |
| `src/preload.ts` | Context bridge |
| `src/main/ipc.ts` | IPC channel definitions |
