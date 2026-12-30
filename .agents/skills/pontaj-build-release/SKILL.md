---
name: pontaj-build-release
description: Safely build and package Pontaj Ture web/PWA and PC ZIP outputs while respecting the project's mandatory dist and service-worker rules.
---
# Pontaj build and release

- Read package.json and build.js before running build.
- Follow root AGENTS.md: regenerate complete dist after application changes and ensure PC ZIP/download links are current.
- Verify all required PWA files, modules, data, icons, installation guide, and ZIP contents.
- Check relative paths and offline precache coverage.
- Never publish or deploy production without explicit approval.
