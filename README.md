<div align="center" style="margin: 24px 0 72px; padding: 0 0 40px;">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="Avnora" src=".github/assets/logo-light.svg" height="56">
  </picture>
</div>

<h2>About AvnoraMobile</h2>

> **Note:** This repository contains the core code of the AvnoraMobile framework. If you want to build an application using AvnoraMobile, start with the [Quick Start](#quick-start).

**AvnoraMobile is a full-stack mobile framework for building ambitious cross-platform applications.**

Follows the **AvnoraPHP** architecture pattern: core mobile subsystems live in `core/`, screens in `app/screens/`, models in `app/models/`, and routes in `routes/mobile.js`.

---

## Quick Start

```sh
node avnora about
node avnora test
node avnora add android
node avnora sync
```

## Core Capabilities

- **Cross-Platform Builds:** Web, Android, iOS, and desktop targets.
- **Native Bridges:** Kotlin and Swift bridge templates with a JS-to-native fallback.
- **Mobile Subsystems:** Bridge, router, store, device, plugins, native UI, live reload, sync, and OTA updates.
- **Models & Data:** Standard `User`, `EmailLog`, and `SystemSetting` models with offline-first storage.
- **Security & Device Support:** Permissions, encrypted vault, biometrics, background tasks, push, deep links, payments, and realtime clients.
- **Project Tooling:** Project-local CLI for adding platforms, syncing assets, generating screens/controllers/models, testing, and diagnostics.

## Project Structure

```text
app/
  models/            User, EmailLog, SystemSetting
  screens/           Application screens
core/                Mobile kernel, bridges, plugins, UI, and services
migrations/          Initial database migration
routes/              Screen routes
dist/                Web bundle synced to platforms
tests/               Mobile framework tests
```

## Models & Migrations

The initial migration creates the standard `users`, `email_logs`, and `system_settings` tables.

## License

MIT ? see [LICENSE](LICENSE).
