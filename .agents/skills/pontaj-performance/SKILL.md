---
name: pontaj-performance
description: Measure and improve Pontaj Ture startup, calendar rendering, large datasets, offline caching, bundle size, and sync performance.
---
# Pontaj performance

- Measure startup, calendar render, search, module load, and sync behavior before optimizing.
- Inspect large JS/CSS/vendor assets and avoid unnecessary duplication in dist.
- Consider low-end mobile devices and offline startup.
- Optimize only with evidence and regression checks.
- Do not cache private/user-specific data in shared caches.
