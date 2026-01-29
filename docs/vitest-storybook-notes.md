# Vitest & Storybook - Testing Improvements

## Overview

Notes on improving the testing feedback loop for AI-assisted development. Current setup (Jest + Playwright) works, but adding Vitest and Storybook would provide faster iteration cycles for React components.

## Current Testing Stack

### ✅ What We Have
- **Jest** - 193 unit tests for `core/` and `main/` modules
- **Playwright** - 32 E2E tests for full app flows
- **TypeScript** - Type checking via `pnpm typecheck`

### ❌ What's Missing
- **Component tests** - React components untested in isolation
- **Visual development** - Must run full app to see UI changes
- **Fast feedback** - Build step required before E2E tests

## What is Storybook?

**Storybook** = A living catalog of UI components in isolation.

### Example Use Case
Instead of:
```bash
pnpm start                    # Launch full app
# Click through settings...
# Wait 20 minutes for break
# See BreakOverlay at 5 seconds remaining
```

With Storybook:
```typescript
// BreakOverlay.stories.tsx
export const LastFewSeconds = () => (
  <BreakOverlay remainingSeconds={5} onEndEarly={() => {}} />
);

export const Normal = () => (
  <BreakOverlay remainingSeconds={20} onEndEarly={() => {}} />
);

export const LongBreak = () => (
  <BreakOverlay remainingSeconds={300} onEndEarly={() => {}} />
);
```

Then run `pnpm storybook` and get a web UI:
```
Sidebar:
├─ BreakOverlay
│  ├─ LastFewSeconds   ← Instant preview
│  ├─ Normal           ← Instant preview
│  └─ LongBreak        ← Instant preview
├─ SettingsWindow
│  ├─ Default
│  ├─ CustomPreset
│  └─ Validation
```

### Benefits
- **See all component states instantly** - No clicking through app
- **Hot reload** - Change code, see result in <1 second
- **Visual regression testing** - Chromatic integration
- **Documentation** - Stories serve as living component docs
- **Isolated development** - Work on UI without backend

## What is Vitest?

**Vitest** = Modern test runner (like Jest, but 10-100x faster).

### Speed Comparison
| Test Runner | 193 tests | Watch mode reload |
|-------------|-----------|-------------------|
| Jest        | ~8 seconds | ~3 seconds |
| Vitest      | ~0.5 seconds | ~0.1 seconds |

### API Compatibility
Vitest uses the **same API as Jest**, so migration is easy:

```typescript
// This works in both Jest and Vitest
import { expect, test } from 'vitest'; // or 'jest'

test('formats time correctly', () => {
  expect(formatTime(125)).toBe('2:05');
});
```

### Key Features
- **Native ESM** - No configuration hacks
- **Vite-powered** - Uses same config as renderer
- **Instant watch mode** - Tests re-run on file save (<100ms)
- **UI mode** - Web-based test explorer (`pnpm vitest --ui`)

## Optimal Testing Pyramid

```
┌─────────────────────────────────────┐
│   E2E Tests (Playwright)             │  ← 8-10 critical flows
│   - Slow (30-60s per test)          │     Runs on CI only
│   - Full app integration            │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│   Component Tests (Storybook)       │  ← Visual validation
│   - Medium (5-10s to load story)    │     Run during development
│   - All UI states visible           │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│   Unit Tests (Vitest)                │  ← Fast feedback
│   - Fast (<1s for all tests)        │     Run in watch mode
│   - Core logic + components         │
└─────────────────────────────────────┘
```

## Proposed Changes for LookAwry

### Phase 1: Add Vitest for Renderer Components

```bash
pnpm add -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

```typescript
// src/renderer/components/BreakOverlay/BreakOverlay.test.tsx
import { render, screen } from '@testing-library/react';
import { BreakOverlay } from './BreakOverlay';

test('shows countdown', () => {
  render(<BreakOverlay remainingSeconds={45} onEndEarly={() => {}} />);
  expect(screen.getByText('0:45')).toBeInTheDocument();
});

test('formats minutes correctly', () => {
  render(<BreakOverlay remainingSeconds={125} onEndEarly={() => {}} />);
  expect(screen.getByText('2:05')).toBeInTheDocument();
});

test('calls onEndEarly when button clicked', () => {
  const mockEndEarly = vi.fn();
  render(<BreakOverlay remainingSeconds={20} onEndEarly={mockEndEarly} />);

  screen.getByTestId('end-break-button').click();
  expect(mockEndEarly).toHaveBeenCalledOnce();
});
```

**Run tests:**
```bash
pnpm vitest           # Run once
pnpm vitest --watch   # Auto-rerun on changes
pnpm vitest --ui      # Web UI
```

### Phase 2: Add Storybook for Visual Development

```bash
npx storybook@latest init
```

```typescript
// src/renderer/components/BreakOverlay/BreakOverlay.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { BreakOverlay } from './BreakOverlay';

const meta: Meta<typeof BreakOverlay> = {
  title: 'Components/BreakOverlay',
  component: BreakOverlay,
  parameters: {
    layout: 'fullscreen', // Break overlay is fullscreen
  },
};

export default meta;
type Story = StoryObj<typeof BreakOverlay>;

export const Default: Story = {
  args: {
    remainingSeconds: 20,
    onEndEarly: () => alert('Break ended early'),
  },
};

export const LastFewSeconds: Story = {
  args: {
    remainingSeconds: 5,
    onEndEarly: () => alert('Break ended early'),
  },
};

export const LongBreak: Story = {
  args: {
    remainingSeconds: 300,
    onEndEarly: () => alert('Break ended early'),
  },
};

export const AlmostDone: Story = {
  args: {
    remainingSeconds: 1,
    onEndEarly: () => alert('Break ended early'),
  },
};
```

**Run Storybook:**
```bash
pnpm storybook  # Opens http://localhost:6006
```

### Phase 3: Reduce E2E Test Count

Keep only critical user flows in Playwright (reduce from 32 to ~8-10 tests):

```typescript
// e2e/critical-flows.e2e.ts
test('complete break cycle', async ({ electronApp }) => {
  // This test covers the FULL user journey:
  // 1. App launches
  // 2. Timer counts down
  // 3. Pre-break warning appears
  // 4. Break overlay shows
  // 5. Break ends
  // 6. Timer resumes
});

test('settings persist across restarts', async ({ electronApp }) => {
  // Change preset, restart app, verify settings loaded
});

test('pause and resume works', async ({ electronApp }) => {
  // Pause timer, verify countdown stops, resume, verify continues
});
```

Move specific UI tests to Vitest/Storybook since they're faster and more focused.

## Developer Workflow Comparison

### Current (Playwright Only)
```bash
# AI suggests change to BreakOverlay.tsx
pnpm build        # 30 seconds
pnpm test:e2e     # 60 seconds
# Total: 90 seconds to see if it works
```

### With Vitest + Storybook
```bash
# AI suggests change to BreakOverlay.tsx
# Vitest auto-runs in watch mode: 0.1 seconds ✅
# Storybook auto-reloads: 0.5 seconds ✅
# Total: 0.6 seconds
```

## AI-Friendly Testing Characteristics

What makes tests "nice" for AI-assisted development:

### 1. Fast Feedback
- **Unit (Vitest):** <1s for all tests
- **Component (Storybook):** <5s to see visual changes
- **E2E (Playwright):** <30s for critical flows

### 2. Clear Failures
```
❌ Bad: "Timeout waiting for element"
✅ Good: "Expected '2:05', received '2:06'"
```

### 3. Visual Output
- Screenshots on failure (Playwright ✅)
- Video recordings (Playwright ✅)
- Live preview (Storybook ✅)
- Test UI explorer (Vitest --ui ✅)

### 4. Stable Selectors
```typescript
// ✅ Good - Stable, semantic
screen.getByTestId('end-break-button')

// ❌ Bad - Brittle, implementation detail
screen.getByClassName('overlay__button--red')
```

### 5. Declarative API
```typescript
// ✅ Testing Library - Declarative
expect(screen.getByText('0:45')).toBeInTheDocument();

// ❌ Raw DOM - Imperative
expect(document.querySelector('.timer')?.textContent).toBe('0:45');
```

### 6. Watch Mode
AI changes code → Tests auto-run → Instant feedback

## Migration Path

### Step 1: Add Vitest (Low Risk)
- Keep Jest for `core/` and `main/`
- Add Vitest only for `renderer/` components
- Gradual migration (both can coexist)

### Step 2: Add Storybook (Zero Risk)
- Doesn't replace any tests
- Pure additive (dev tool, not test runner)
- Start with 1-2 components

### Step 3: Trim E2E Tests (Optional)
- Move UI-specific tests to Vitest
- Keep only integration flows in Playwright
- Run E2E only on CI, not locally

## Resources

- [Vitest](https://vitest.dev/) - Official docs
- [Storybook](https://storybook.js.org/) - Official docs
- [Testing Library](https://testing-library.com/) - React testing utilities
- [Storybook + Playwright](https://storybook.js.org/docs/writing-tests/test-runner) - Integration guide

## Conclusion

**Current setup is good**, but adding Vitest + Storybook would:
- ✅ **10-100x faster feedback** for component development
- ✅ **Visual preview** of all UI states without full app
- ✅ **Better AI iteration** - Sub-second test runs in watch mode
- ✅ **Living documentation** - Stories serve as component examples

**Not a priority** for current project state, but valuable for future feature development or future projects.

---

*These are optimization ideas, not criticisms. The current Jest + Playwright setup is working well and all 225 tests are passing.*
