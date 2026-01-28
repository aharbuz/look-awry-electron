# LookAwry

Eye strain break reminders for developers.

LookAwry is a menu bar app that reminds you to take regular eye breaks using the 20-20-20 rule or custom schedules.

## Features

- **20-20-20 Rule**: Every 20 minutes, look at something 20 feet away for 20 seconds
- **Pomodoro Mode**: 25 minute work sessions with 5 minute breaks
- **Custom Schedules**: Configure your own work and break durations
- **Smart Pause**: Automatically pauses during video calls
- **Multi-monitor Support**: Break overlay appears on all screens
- **Menu Bar Timer**: Countdown display in your system tray

## Installation

```bash
# Clone the repository
git clone https://github.com/aharbuz/look-awry-electron.git
cd look-awry-electron

# Install dependencies
pnpm install

# Run in development mode
pnpm start
```

## Development

### Prerequisites

- Node.js 20+
- pnpm

### Commands

```bash
# Run unit tests (189 tests)
pnpm test

# Run tests in watch mode
pnpm test:watch

# Type check
pnpm typecheck

# Build for distribution
pnpm make
```

### Project Structure

```
src/
├── core/           # Pure TypeScript library (130 tests)
│   ├── BreakTimer.ts      # State machine for work/break cycles
│   ├── Settings.ts        # User preferences + persistence
│   ├── BreakPreset.ts     # Preset configurations
│   └── ...
├── main/           # Electron main process (59 tests)
│   ├── TrayManager.ts     # System tray with countdown
│   ├── WindowManager.ts   # Window factory
│   ├── ipc.ts             # IPC communication
│   └── ...
├── main.ts         # App entry point
├── preload.ts      # Context bridge (window.lookAwry API)
└── renderer/       # React UI components (TODO)
```

## Architecture

The app uses a layered architecture:

1. **Core Library** (`src/core/`) - Pure TypeScript with no Electron dependencies
   - `BreakTimer` - State machine for work/break cycles
   - `Settings` - User preferences with persistence
   - `BreakPreset` - Predefined timing configurations (20-20-20, Pomodoro, Custom)

2. **Main Process** (`src/main/`) - Electron app lifecycle and system integration
   - `TrayManager` - System tray with countdown display
   - `WindowManager` - Window creation for settings, overlay, notifications
   - `ipc.ts` - IPC channel handlers

3. **Renderer** (`src/renderer/`) - React UI components (coming soon)
   - Settings window
   - Break overlay
   - Pre-break notification

## Testing

The app is designed for comprehensive automated testing:

- **Unit Tests**: Jest tests for core library and main process (189 tests)
- **E2E Tests**: Playwright tests for UI interactions (coming soon)

```bash
# Run all tests
pnpm test

# Run with coverage
pnpm test:coverage
```

## Implementation Status

| Phase | Description | Status |
|-------|-------------|--------|
| P1 | Core Library | ✅ Complete |
| P2 | Electron Main Process | ✅ Complete |
| P3 | React UI Components | 🔲 TODO |
| P4 | Playwright E2E Tests | 🔲 TODO |
| P5 | Multi-Screen & Polish | 🔲 TODO |
| P6 | Packaging & Distribution | 🔲 TODO |

## License

MIT
