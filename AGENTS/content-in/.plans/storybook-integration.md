# Storybook Integration Plan

Add Storybook for component testing and visual development of LookAwry's React components.

## Dependencies to Install

```bash
pnpm add -D @storybook/react-vite @storybook/addon-essentials @storybook/addon-interactions @storybook/addon-a11y @storybook/test @storybook/react storybook @storybook/test-runner
```

## Files to Create

### 1. `.storybook/main.ts`
```typescript
import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/renderer/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-essentials', '@storybook/addon-interactions', '@storybook/addon-a11y'],
  framework: { name: '@storybook/react-vite', options: {} },
};

export default config;
```

### 2. `.storybook/preview.ts`
- Import global.css
- Call `setupMockLookAwryApi()` to initialize mocks
- Set dark background default

### 3. `.storybook/mocks/lookAwryMock.ts`
Mock the full `LookAwryAPI` interface from `src/preload.ts:69-99`:
- `timer.pause/resume/takeBreakNow/skipBreak/endBreakEarly/getState/onStateUpdate/onEvent`
- `settings.get/update/updatePreset/updateCustomWorkDuration/updateCustomBreakDuration/updateSmartPause/updateLaunchAtLogin/updateWithConfirm`
- `window.close/openSettings`

Provide helpers: `setMockTimerState()`, `setMockSettings()`, `emitMockEvent()`, `resetMocks()`

### 4. Story Files (co-located with components)
| Component | Stories | Interaction Tests |
|-----------|---------|-------------------|
| `TrayPopup.stories.tsx` | Working, Paused, SmartPaused, OnBreak, Loading | Pause, Resume, TakeBreak clicks |
| `SettingsWindow.stories.tsx` | Preset202020, Pomodoro, Custom, TogglesOn/Off | Select preset, toggle smart pause |
| `BreakOverlay.stories.tsx` | BreakStart, Midway, LongBreak, AlmostDone, NotInBreak | EndBreakEarly click |
| `PreBreakNotification.stories.tsx` | 60s, 30s, 10s countdown states | TakeBreakNow, SkipBreak clicks |

## Scripts to Add (package.json)

```json
"storybook": "storybook dev -p 6006",
"build-storybook": "storybook build",
"test-storybook": "test-storybook"
```

## Key Files to Reference

| File | Purpose |
|------|---------|
| `src/preload.ts:69-99` | `LookAwryAPI` interface to mock |
| `src/renderer/testIds.ts` | Test IDs for element selection in play functions |
| `src/renderer/styles/global.css` | Import in preview.ts |

## Implementation Order

0. Commit and push existing changes (CLAUDE.md, AGENTS/ directory)
1. Install dependencies
2. Create `.storybook/main.ts` and `.storybook/preview.ts`
3. Create `.storybook/mocks/lookAwryMock.ts` with full API mock
4. Create `TrayPopup.stories.tsx` (simplest component, validate setup)
5. Create remaining stories: SettingsWindow, BreakOverlay, PreBreakNotification
6. Add npm scripts to package.json

## Verification

1. Run `pnpm storybook` - should open at localhost:6006
2. Verify all 4 components render in sidebar
3. Click through each story variant
4. Run `pnpm test-storybook` - interaction tests should pass
5. Check Actions panel shows mock function calls when clicking buttons
