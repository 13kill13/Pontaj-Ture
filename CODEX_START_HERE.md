# Codex setup — Pontaj Ture

## Existing project constraints
Read the existing root AGENTS.md first. It contains project-specific product, branding, offline/PWA, Supabase, UI, and build requirements. These additions do not replace those rules.

## Repository skills
Skills live under .agents/skills and are versioned with the project. Codex should discover them when this repository is trusted and opened from its root. Use /skills to inspect availability; invoke with $skill-name when needed.

## Custom agents
Project agents are in .codex/agents. They inherit the parent session's permissions and tool access. They do not gain Supabase or Cloudflare access automatically.

## First task — read-only audit
Use Plan mode and send:

"Read AGENTS.md and CODEX_START_HERE.md. Perform a read-only, evidence-based audit of the entire Pontaj Ture repository. Use $pontaj-product-audit, $pontaj-architecture, $pontaj-ui-ux, $pontaj-supabase, $pontaj-cloudflare, $pontaj-security, and $pontaj-qa where relevant. Inventory every user-facing feature and trace critical workflows. Map the offline-first PWA, calendar/shift calculations, local persistence, Supabase Auth/RLS/sync, Cloudflare Pages/Workers configuration if present, build/dist/PC archive pipeline, service worker cache, and current tests. Establish build/test baseline. Produce a feature inventory, architecture map, UX audit, security/data-integrity risk register, target design system, and phased implementation plan with acceptance criteria. Do not edit application code, apply migrations, alter production services, or deploy during this audit. Distinguish confirmed facts from assumptions and unknowns."

## Safety
Do not expose secrets, erase local/offline user data, break relative asset paths, or remove existing features without evidence. Follow the existing AGENTS.md requirements, including service-worker cache versioning and complete dist regeneration for application changes. Keep implementation in a separate branch and phase changes with tests.
