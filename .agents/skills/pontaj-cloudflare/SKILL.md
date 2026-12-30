---
name: pontaj-cloudflare
description: Inspect and safely maintain Pontaj Ture Cloudflare Pages/Workers hosting, routes, bindings, caching, and deployment workflow.
---
# Pontaj Ture Cloudflare

- Inspect repository workflows and config to determine whether Pages, Workers, or other Cloudflare products are actually used.
- Do not assume wrangler.toml or a Worker exists if absent.
- Check relative asset paths, SPA/PWA routing, headers, cache behavior, build output, and deployment branch assumptions.
- Separate preview and production environments.
- Do not deploy, alter DNS, purge caches, or change production bindings without explicit approval.
