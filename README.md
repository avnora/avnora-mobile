# AvnoraMobile

**Mobile development framework** from **AVNORA** — *Engineering What's Next.*

Follows the exact **AvnoraPHP** architecture pattern: all core mobile subsystems (**Bridge, Router, Store, Device, Plugins, Event, Sync**) live inside `core/`, with screens in `app/screens/`, routes in `routes/mobile.js`, and a project-local `avnora` CLI.

## Quick Start

```sh
node avnora about
node avnora test
node avnora add android
node avnora sync
```

## Structure

- `core/` — `Application`, `Bridge`, `Router`, `Event`, `Store`, `Device`, `Plugins`, `PluginsBuiltin` (16 plugins), `AppServices` (12 services), `StateAndForms`, `MobileDb`, `SecureVault`, `NativeUI`, `NativeThread`, `LiveReload`, `Sync`
- `app/screens/` — Application screens
- `routes/mobile.js` — Screen routes & middleware
- `dist/` — Web bundle synced into `android/` and `ios/`
- `avnora` — Project-local CLI (`add`, `sync`, `run`, `serve`, `pwa:init`, `config:check`, `doctor`, `clean`, `make:screen`, `make:plugin`, `make:controller`, `make:model`, `make:middleware`, `make:service`, `route:list`, `test`, `about`, `help`)
