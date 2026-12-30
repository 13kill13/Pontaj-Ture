---
name: pontaj-frontend
description: Implement and refactor Pontaj Ture frontend components and interactions while preserving its existing vanilla JavaScript module architecture and accessibility.
---
# Pontaj Ture frontend engineering

- Inspect current DOM contracts, module initialization order, CSS layering, and event delegation before edits.
- Follow the project's actual JavaScript conventions; do not introduce a framework without a documented case and approval.
- Avoid breaking IDs, data attributes, globals, inline handlers, and script dependencies used by modules/tests.
- Keep interactions accessible, responsive, keyboard-operable, and robust under offline use.
- Avoid duplicate CSS overrides and uncontrolled specificity growth.
- Update service worker cache version and precache list for every app asset change, per AGENTS.md.
