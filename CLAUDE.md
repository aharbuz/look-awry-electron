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

# Build app (for E2E tests)
pnpm build

# Run E2E tests
pnpm test:e2e

# Run E2E tests with visible browser
pnpm test:e2e:headed

# Start Storybook (component development)
pnpm storybook

# Run Storybook interaction tests (requires Storybook running)
pnpm test-storybook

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
│   ├── testApi.ts           # E2E test API (NODE_ENV=test only)
│   ├── index.ts             # Module exports
│   └── __tests__/           # Jest unit tests (59 tests)
├── main.ts                  # App entry point & LookAwryApp orchestrator
├── preload.ts               # Context bridge (window.lookAwry API)
├── renderer.tsx             # React entry point
└── renderer/                # React UI
    ├── App.tsx              # Hash-based router
    ├── testIds.ts           # Centralized data-testid
    ├── styles/global.css    # Theme & reset styles
    └── components/          # TrayPopup, SettingsWindow, BreakOverlay, PreBreakNotification

e2e/                         # Playwright E2E tests
├── electron-app.ts          # Test fixtures & TestApi class
├── app-launch.e2e.ts        # GT-01: App launch tests
├── timer.e2e.ts             # GT-02, GT-07: Timer & pause/resume
├── settings-window.e2e.ts   # GT-03, GT-04: Settings & presets
├── break-overlay.e2e.ts     # GT-05: Break overlay tests
└── pre-break-notification.e2e.ts  # GT-06: Pre-break tests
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

### E2E Testing with Playwright
```typescript
// Use electronApp.evaluate() to access main process
// IMPORTANT: First arg is Electron module, second is your custom arg
await electronApp.evaluate(({ BrowserWindow }, myArg) => {
  // Access Electron APIs and global lookAwryApp
  const app = (global as any).lookAwryApp;
  app?.timer?.simulateTicks(myArg);
}, 5);

// Get timer state
const state = await electronApp.evaluate(() => {
  const app = (global as any).lookAwryApp;
  return app?.timer?.state;
});

// Fast-forward to break for testing
await electronApp.evaluate(() => {
  const app = (global as any).lookAwryApp;
  app?.timer?.fastForwardToBreak();
});

// Clean up windows in afterEach to avoid timeout
await electronApp.evaluate(({ BrowserWindow }) => {
  BrowserWindow.getAllWindows().forEach((win) => win.destroy());
});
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
- [x] 63 unit tests (including 4 icon loading tests)

### Phase 3: React UI Components ✅
- [x] TrayPopup component
- [x] SettingsWindow component
- [x] BreakOverlay component
- [x] PreBreakNotification component

### Phase 4: Playwright E2E Tests ✅
- [x] GT-01: App launch tests (4 tests)
- [x] GT-02: Timer countdown tests (2 tests)
- [x] GT-03: Settings window opens (4 tests)
- [x] GT-04: Preset selection (5 tests)
- [x] GT-05: Break overlay tests (6 tests)
- [x] GT-06: Pre-break notification (7 tests)
- [x] GT-07: Pause/resume tests (4 tests)
- [x] 32 E2E tests passing

### Phase 5: Multi-Screen & Polish ✅
- [x] Overlay on all displays (WindowManager already supports this)
- [x] App icon (eye icon using Lucide)
- [x] Launch at login (settings support already added)
- [x] Icon generation script (`scripts/generate-icons.ts`)
- [x] 4 unit tests for icon loading

### Phase 6: Packaging ✅
- [x] DMG output (MakerDMG configured in forge.config.ts)
- [x] README documentation (updated with installation and usage)
- [x] ZIP output for macOS
- [ ] GitHub release (user action required)

### Phase 7: UI Polish & Human Testing Fixes ✅
- [x] Pre-break notification window height increased (100px → 150px)
- [x] Pre-break notification shows actual countdown (not "Soon")
- [x] Settings window scrollable when Custom preset selected
- [x] Confirmation dialog when changing break schedule (Reset Timer / Keep Current / Cancel)
- [x] Break overlay uses simpleFullscreen (avoids macOS Mission Control animation)
- [x] Break overlay has 0.5s fade-in CSS animation
- [x] Test mode bypasses confirmation dialog for E2E tests

## Things to Remember

1. **Run tests frequently** - `pnpm test` should always pass (193 unit + 32 E2E + 27 Storybook tests)
2. **Type check before commits** - `pnpm typecheck`
3. **Pre-break warning fires at 60 seconds** - Defined in `BreakTimer.PRE_BREAK_WARNING_THRESHOLD`
4. **Use `/frontend-design` skill** for UI components to get polished designs
5. **Package manager is pnpm** - Not npm or yarn
6. **Context bridge is secure** - Renderer only has access to `window.lookAwry` API
7. **TimerPhase enum values** - Use `'inBreak'` not `'onBreak'` (see `src/core/TimerState.ts`)
8. **E2E tests require build first** - Run `pnpm build` before `pnpm test:e2e`
9. **Playwright evaluate()** - First arg is Electron module, second is your custom arg

## File Locations

| File | Purpose |
|------|---------|
| `AGENTS/PROGRESS.md` | Session log and phase status |
| `CLAUDE.md` | This file - Claude instructions |
| `jest.config.js` | Jest configuration |
| `playwright.config.ts` | Playwright E2E configuration |
| `tsconfig.json` | TypeScript configuration |
| `forge.config.ts` | Electron Forge configuration |
| `.mcp.json` | MCP server configuration (Playwright) |
| `src/main.ts` | App entry point |
| `src/preload.ts` | Context bridge |
| `src/main/ipc.ts` | IPC channel definitions |
| `src/main/testApi.ts` | E2E test API (test mode only) |
| `e2e/electron-app.ts` | Playwright test fixtures |

## Session Artifacts

Session documentation is stored in `AGENTS/`:
```
AGENTS/
├── convos/          # Exported conversations
├── plans/           # Ad-hoc planning docs
└── PROGRESS.md      # Running log of session work
```
