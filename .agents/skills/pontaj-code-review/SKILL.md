---
name: pontaj-code-review
description: Review Pontaj Ture diffs for correctness, calculation regressions, offline failures, data loss, security, accessibility, and build completeness.
---
# Pontaj code review

- Review changed lines and surrounding callers.
- Prioritize bugs in calculations, local persistence, sync, service worker caching, auth/RLS, and user data handling.
- Check whether tests cover the changed behavior and whether dist/build rules are followed.
- Report only actionable findings with severity and file/line evidence.
- Distinguish confirmed defects from risks and style preferences.
