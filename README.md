# LookAwry

Eye strain break reminders for developers.

LookAwry is a cross-platform menu bar app that reminds you to take regular eye breaks using the 20-20-20 rule or custom schedules.

## Features

- **20-20-20 Rule**: Every 20 minutes, look at something 20 feet away for 20 seconds
- **Pomodoro Mode**: 25 minute work sessions with 5 minute breaks
- **Custom Schedules**: Configure your own work and break durations
- **Pre-break Notifications**: Get a heads-up 60 seconds before each break
- **Multi-monitor Support**: Break overlay appears on all screens
- **Menu Bar Timer**: Countdown display in your system tray
- **Pause/Resume**: Easily pause the timer when needed
- **Launch at Login**: Start automatically with your computer

## Installation

### Download

Download the latest release for your platform from the [Releases](https://github.com/aharbuz/look-awry-electron/releases) page:

- **macOS**: `LookAwry-x.x.x-arm64.dmg` (Apple Silicon) or `LookAwry-x.x.x-x64.dmg` (Intel)
- **Windows**: `LookAwry-x.x.x-Setup.exe`
- **Linux**: `lookawry_x.x.x_amd64.deb` or `lookawry-x.x.x.x86_64.rpm`

### Build from Source

```bash
# Clone the repository
git clone https://github.com/aharbuz/look-awry-electron.git
cd look-awry-electron

# Install dependencies
pnpm install

# Run in development mode
pnpm start

# Build distributable
pnpm make
```

## Usage

1. **Launch the app** - LookAwry appears in your menu bar/system tray
2. **Click the tray icon** - Opens the popup with timer controls
3. **Select a preset** - Choose 20-20-20, Pomodoro, or Custom
4. **Take breaks** - When the timer reaches zero, a full-screen overlay appears
5. **Look away** - Focus on something 20 feet away until the break ends

### Keyboard Shortcuts

- Click **Pause** to pause the timer
- Click **Resume** to continue
- Click **Take Break Now** to start a break immediately
- Click **Skip Break** to dismiss an upcoming break

## Development

### Prerequisites

- Node.js 20+
- pnpm

### Commands

```bash
# Run unit tests (193 tests)
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run E2E tests (32 tests)
pnpm test:e2e

# Run E2E tests with visible browser
pnpm test:e2e:headed

# Start Storybook (component development)
pnpm storybook

# Run Storybook interaction tests (27 tests)
pnpm test-storybook

# Type check
pnpm typecheck

# Build for distribution
pnpm make
```

### Project Structure

```
src/
├── core/           # Pure TypeScript library (130 unit tests)
│   ├── BreakTimer.ts      # State machine for work/break cycles
│   ├── Settings.ts        # User preferences + persistence
│   ├── BreakPreset.ts     # Preset configurations
│   └── TimeSource.ts      # Time abstraction for testing
├── main/           # Electron main process (59 unit tests)
│   ├── TrayManager.ts     # System tray with countdown
│   ├── WindowManager.ts   # Window factory
│   ├── ipc.ts             # IPC communication
│   └── ElectronStorage.ts # Persistent storage
├── renderer/       # React UI components
│   ├── App.tsx            # Hash-based router
│   ├── components/        # TrayPopup, SettingsWindow, BreakOverlay
│   └── testIds.ts         # Centralized test IDs
├── main.ts         # App entry point
└── preload.ts      # Context bridge (window.lookAwry API)

e2e/                # Playwright E2E tests (32 tests)
├── app-launch.e2e.ts
├── timer.e2e.ts
├── settings-window.e2e.ts
└── break-overlay.e2e.ts
```

## Architecture

The app uses a layered architecture designed for testability:

1. **Core Library** (`src/core/`) - Pure TypeScript with no Electron dependencies
   - `BreakTimer` - Event-driven state machine for work/break cycles
   - `Settings` - User preferences with pluggable storage
   - `TimeSource` - Abstraction for time (enables fast-forward in tests)

2. **Main Process** (`src/main/`) - Electron app lifecycle and system integration
   - `TrayManager` - System tray with countdown display
   - `WindowManager` - Window creation for settings, overlay, notifications
   - Secure IPC with context isolation

3. **Renderer** (`src/renderer/`) - React UI components
   - All components use `data-testid` for Playwright automation
   - Communicates with main process via `window.lookAwry` API

## Testing

The app has 252 tests across three layers:

- **Unit Tests**: 193 Jest tests for core library and main process
- **E2E Tests**: 32 Playwright tests for full app UI interactions
- **Storybook Tests**: 27 interaction + a11y tests for isolated components

```bash
# Run all unit tests
pnpm test

# Run E2E tests
pnpm test:e2e

# Run Storybook interaction tests
pnpm test-storybook
```

## License

MIT
