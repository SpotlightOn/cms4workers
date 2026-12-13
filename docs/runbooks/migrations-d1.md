# D1 migrations (runbook)

Source of truth: `drizzle/*.sql`. Bundled runtime copy: `src/db/migrations.ts` (generated).

## Generate migrations

```sh
pnpm auth:schema      # if Better Auth schema changed -> src/db/schema.ts
pnpm db:generate      # drizzle-kit generate + scripts/build-migrations.ts
```

- Updates `drizzle/*.sql`, `drizzle/meta/*`, and `src/db/migrations.ts`.
- Review generated SQL before applying, especially for data-destructive changes.

## Apply migrations

```sh
pnpm db:migrate         # local D1 (DB)
pnpm db:migrate:remote  # remote D1 (DB)
```

## Current baseline

- Apply through `0013_entry_revisions.sql` for current features (SEO/scheduling/OG fields, media metadata/focal fields, `entry_revision`, etc.).
- Binding/config: `cloudflare.config.ts` (`DB`).

## Runtime migration behavior

- `src/db/migrate.ts` can apply pending bundled migrations on fresh/uninitialized DBs (useful for local dev stores).
- Applied migrations tracked in `d1_migrations` to avoid reapplication.

## Checklist

1. Generate (`pnpm db:generate`) and review SQL/diff.
2. Apply to local, then remote targets.
3. Regenerate runtime types after config changes: `pnpm exec cf workers types`.
4. Verify: `pnpm typecheck && pnpm test` (and `pnpm build:client` for client changes), smoke-test admin/editor, preview, revisions, search/feed/sitemap as relevant.

## Troubleshooting

- **Schema mismatch/errors at runtime:** confirm target DB is on expected migration level; apply pending migrations.
- **Generated files out of sync:** rerun `pnpm db:generate` (includes `build-migrations.ts`) after schema/journal changes.
