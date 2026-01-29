# Elixir Rebuild - Learning Exercise Notes

## Overview

Notes on rebuilding LookAwry using Elixir as a learning exercise. While Electron/TypeScript is working well, exploring Elixir could provide interesting architectural lessons.

## Can You Build Mac Apps with Elixir?

**Yes**, but it's not as straightforward as native tools. Here are the viable approaches:

## Approach 1: Web-based GUI with Desktop Wrapper

Build a Phoenix/LiveView web interface and wrap it with a desktop shell:

### Options:
- **Electron** - What we currently use (JavaScript wrapper)
- **Tauri** - Rust-based, much lighter than Electron (~10MB vs ~150MB)
- **Desktop library** - Elixir wrapper for these tools

### Why This Works:
- Phoenix LiveView excels at real-time updates (perfect for timer countdown)
- Server-side state management (OTP supervision trees)
- WebSocket-based reactivity (similar to React but server-driven)

## Approach 2: Native GUI with wxWidgets

Elixir can use `:wx` (Erlang's wxWidgets bindings) for truly native macOS UIs:

```elixir
:wx.new()
frame = :wxFrame.new(:wx.null(), -1, "LookAwry")
:wxFrame.show(frame)
```

### Pros:
- Native macOS widgets
- No web wrapper overhead
- Direct access to system APIs

### Cons:
- Very low-level API (tedious to work with)
- Not commonly used in Elixir community
- Limited documentation/examples

## Approach 3: Menu Bar/Tray App (Best Fit?)

For LookAwry's use case (menu bar app), consider:

1. **Elixir backend** - Timer logic, state management, settings
2. **macOS native tray** - Via Rust/Swift NIF (Native Implemented Function)
3. **Web UI** - Phoenix LiveView for settings/overlay windows

### Architecture:
```
┌─────────────────────────────────┐
│  macOS System Tray (Native)     │  ← Rust/Swift NIF
└─────────────────────────────────┘
              ↓
┌─────────────────────────────────┐
│  Elixir/OTP Application         │  ← Core logic
│  - BreakTimer GenServer         │
│  - Settings supervision tree    │
│  - Phoenix LiveView UI          │
└─────────────────────────────────┘
```

## Distribution Options

### Burrito
Bundles ERTS (Erlang runtime) into a single executable:
```bash
mix burrito.release
# Produces: lookawry (single binary)
```

### Mix Release
Standard Elixir release tool:
```bash
mix release
# Produces: _build/prod/rel/lookawry/
```

## Key Limitations

1. **No direct Cocoa/AppKit access** - Would need NIFs (Native Implemented Functions)
2. **Bundle size** - Minimum ~50-100MB (includes BEAM VM)
3. **App Store** - Code signing/notarization more complex than Swift apps
4. **Native system tray** - Requires Rust or Swift NIF wrapper

## Where Elixir Would Shine

LookAwry features that benefit from Elixir/OTP:

- **Timer state machine** - GenServer with timeout handling
- **Scheduled breaks** - Process scheduling (`:timer.send_after/2`)
- **Settings persistence** - ETS or Mnesia
- **Multi-user support** - If we ever wanted networked break sync
- **Fault tolerance** - Supervisor trees (app crashes? Timer restarts cleanly)

## Learning Value

### What You'd Learn:
1. **OTP Design Patterns** - GenServers, Supervisors, Applications
2. **Phoenix LiveView** - Real-time UI without JavaScript
3. **NIFs** - Calling native code from Elixir
4. **Distribution** - Building standalone desktop apps from BEAM
5. **Process modeling** - Actor model for timer logic

### What You'd Miss:
1. **Native macOS development** - Still using web views or NIFs
2. **Simple distribution** - More complex than `pnpm make`
3. **Rich ecosystem** - Electron has more desktop-specific libraries

## Recommended Approach (If Rebuilding)

### Phase 1: Core in Elixir
```elixir
defmodule LookAwry.BreakTimer do
  use GenServer

  def start_link(settings) do
    GenServer.start_link(__MODULE__, settings, name: __MODULE__)
  end

  def init(settings) do
    schedule_tick()
    {:ok, %{
      phase: :working,
      remaining_seconds: settings.work_duration,
      settings: settings
    }}
  end

  def handle_info(:tick, state) do
    # Timer logic here
    schedule_tick()
    {:noreply, updated_state}
  end

  defp schedule_tick do
    Process.send_after(self(), :tick, 1000)
  end
end
```

### Phase 2: Tray via Tauri/Rust
- Use Tauri (Rust) for native system tray
- Call Elixir backend via HTTP or Ports

### Phase 3: UI via Phoenix LiveView
```elixir
defmodule LookAwryWeb.SettingsLive do
  use Phoenix.LiveView

  def render(assigns) do
    ~H"""
    <div class="settings">
      <h1>Break Settings</h1>
      <select phx-change="preset_changed">
        <option>20-20-20</option>
        <option>Pomodoro</option>
      </select>
    </div>
    """
  end

  def handle_event("preset_changed", %{"preset" => preset}, socket) do
    LookAwry.BreakTimer.update_preset(preset)
    {:noreply, socket}
  end
end
```

## Conclusion

**For LookAwry specifically:** Electron/TypeScript is the pragmatic choice.

**For learning Elixir:** Building a simpler menu bar app (weather, system monitor, etc.) would be a better first project. Less GUI complexity, more focus on OTP patterns.

**Hybrid approach:** Keep Electron frontend, rebuild core timer logic in Elixir as a learning exercise. Compare the two implementations.

## Resources

- [Desktop library](https://github.com/elixir-desktop/desktop) - Elixir desktop app framework
- [Burrito](https://github.com/burrito-elixir/burrito) - Single binary releases
- [Phoenix LiveView](https://hexdocs.pm/phoenix_live_view/) - Real-time server UIs
- [Tauri](https://tauri.app/) - Lightweight Electron alternative (pairs well with Elixir backend)

## Next Steps (If Pursuing)

1. **Simple prototype** - GenServer-based timer with console output
2. **Add Phoenix** - LiveView UI for settings
3. **Tray integration** - Rust NIF or Tauri wrapper
4. **Compare complexity** - Lines of code, bundle size, maintainability

---

*These are notes for future exploration, not a criticism of the current Electron implementation which is working excellently.*
