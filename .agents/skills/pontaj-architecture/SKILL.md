---
name: pontaj-architecture
description: Map and evolve Pontaj Ture's modular JavaScript, offline-first PWA, calendar domain, persistence, synchronization, build, and deployment architecture.
---
# Pontaj Ture architecture

- Derive the actual runtime and module graph from source, script order, imports, build.js, and tests.
- Map calendar/shift domain logic separately from UI, storage, sync, auth, and operative/legal content.
- Trace local-first persistence, sync queue conflict handling, offline boot, service worker precache, and generated dist artifacts.
- Identify coupling, duplicate logic, global state, circular dependencies, and risky load-order assumptions with evidence.
- Preserve relative paths and existing public behavior.
- Propose incremental boundaries and rollback steps; do not rewrite the app wholesale.
