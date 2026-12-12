# Backup & restore (runbook)

Compact operational notes for D1, R2, and KV data.

## Scope

| Store | Contains | Notes |
| --- | --- | --- |
| D1 (`DB`) | Auth tables, content (`entry`, `entry_revision`, `content_type`), media metadata, taxonomy/menus, settings-adjacent app data, `rate_limit`, migration state (`d1_migrations`) | Primary structured data |
| R2 (`MEDIA_R2`) | Uploaded media objects (files/keys referenced by `media`) | Binary assets; restore must keep keys/refs consistent with DB |
| KV (`SETTINGS`) | Site settings (e.g. `siteName`, `home`, `hierarchicalUrls`) | Small but important config state |

## Before changes

- Identify target: local (`cf --local` / `.cloudflare/state`) or Cloudflare remote.
- Record app version/migration level (latest expected: `0013_entry_revisions.sql`).
- Prefer maintenance window for restore operations.

## D1

### Cloudflare (cf)

- Export/backup and import/restore with the D1 tooling of `cf` (`cf d1 export` / `cf d1 raw <DATABASE_ID> --sql ...`). Check the exact subcommands and flags with `pnpm exec cf d1 --help`.
- After restore, apply missing migrations if needed: `pnpm db:migrate:remote`.

### Local

- Local state is under `.cloudflare/state/v3/...` for `cf dev` and the tests (paths may vary by tool/version). Back up by copying the relevant local D1 state while services are stopped.
- Reapply migrations: `pnpm db:migrate`.

## R2 (`MEDIA_R2`)

- Back up objects by syncing/copying bucket contents (`cf r2 objects`, S3-compatible tooling, or provider tools depending on target).
- Restore objects with original keys to preserve `media` references/URLs.
- If keys change, update corresponding `media` records (and any stored references) consistently.

## KV (`SETTINGS`)

- Export key/value pairs before destructive changes; restore known keys (`siteName`, `hierarchicalUrls`, `home`, etc.) as needed.
- Validate public rendering/navigation after restore.

## Validation after restore

- Confirm migrations applied through `0013` and app starts.
- Spot-check: login/admin access, entry rendering, media files, menus/settings, sitemap/feed/search, preview and revisions.
- Run checks when feasible: `pnpm typecheck && pnpm test` (and `pnpm build:client` if client changed).
