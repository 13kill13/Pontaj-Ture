---
name: pontaj-supabase
description: Audit Pontaj Ture Supabase Auth, user data schema, RLS, sync queue, conflict handling, and safe migrations.
---
# Pontaj Ture Supabase

- Inspect schema.sql, auth and sync modules, client initialization, migrations, generated types, and tests.
- Distinguish repository configuration from verified remote Supabase configuration.
- Verify user ownership constraints, RLS policies, grants, privileged functions, and service-role key isolation.
- Trace local-first data, sync queue, retries, conflicts, logout, and multi-device behavior.
- Preserve offline access and local data when auth/network fails.
- Never reset, truncate, drop production data, or apply remote migrations without explicit approval.
