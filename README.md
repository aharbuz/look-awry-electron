# LookAwry

Eye strain break reminders for developers.

LookAwry is a menu bar app that reminds you to take regular eye breaks using the 20-20-20 rule or custom schedules.

## Features

- **20-20-20 Rule**: Every 20 minutes, look at something 20 feet away for 20 seconds
- **Pomodoro Mode**: 25 minute work sessions with 5 minute breaks
- **Custom Schedules**: Configure your own work and break durations
- **Smart Pause**: Automatically pauses during video calls (coming soon)
- **Multi-monitor Support**: Break overlay appears on all screens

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

- Node.js 18+
- pnpm

### Commands

```bash
# Run unit tests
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
├── core/           # Pure TypeScript library - all business logic
├── main/           # Electron main process
└── renderer/       # React UI components
```

## Architecture

The app uses a layered architecture:

1. **Core Library** (`src/core/`) - Pure TypeScript with no Electron dependencies
   - `BreakTimer` - State machine for work/break cycles
   - `Settings` - User preferences with persistence
   - `BreakPreset` - Predefined timing configurations

2. **Main Process** (`src/main/`) - Electron app lifecycle and system integration
   - System tray management
   - Window creation
   - IPC communication

3. **Renderer** (`src/renderer/`) - React UI components
   - Tray popup
   - Settings window
   - Break overlay

## Testing

The app is designed for comprehensive automated testing:

- **Unit Tests**: Jest tests for core library (80+ tests)
- **E2E Tests**: Playwright tests for UI interactions

```bash
# Run all tests
pnpm test

# Run E2E tests
pnpm test:e2e
```

## License

MIT
