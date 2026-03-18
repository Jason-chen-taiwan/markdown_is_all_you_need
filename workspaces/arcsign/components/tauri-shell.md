---
id: "tauri-shell"
name: "Tauri Desktop Shell"
layer: frontend
status: completed
progress: 100
dependencies:
  - id: rust-backend
    type: requires
    description: "Tauri shell wraps the Rust backend"
owner: "Desktop Team"
tags:
  - desktop
  - tauri
  - security
priority: high
created: "2025-03-01"
updated: "2026-02-01"
---

# Tauri Desktop Shell

The Tauri v1 shell that packages the React frontend as a native desktop application for macOS, Windows, and Linux.

## Responsibilities

- Native window management and system tray
- Screenshot protection (security feature)
- Auto-update via Tauri updater (dl.arcsign.io)
- Cross-platform builds (arm64 + x86_64 on macOS, x64 on Windows/Linux)

## Configuration

- `tauri.conf.json` - Window size, permissions, updater endpoint
- CSP headers for security
- Custom protocol handlers
