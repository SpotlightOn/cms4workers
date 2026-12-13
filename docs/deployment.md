# Deployment

One source and `cloudflare.config.ts` target Cloudflare Workers.

## Environment & bindings

Configure via secrets and `bindings` in `cloudflare.config.ts`. See `.dev.vars.example` for local development.

Common variables/bindings: `DB` (D1), `MEDIA_R2` (R2), `SETTINGS` (KV), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ADMIN_EMAILS`, SMTP settings, Turnstile keys. Regenerate runtime types after config changes: `pnpm exec cf workers types` (the `typecheck` script runs it).

## Client bundle

`pnpm build:client` builds the React Admin SPA to `public/assets/`. `dev`, `build` and `deploy` run it.

## Commands

```sh
pnpm dev             # build client + cf dev
pnpm build           # build client + cf build
pnpm deploy          # build client + cf deploy
pnpm db:migrate      # local D1
pnpm db:migrate:remote
```

## Cloudflare

| Service | Used for | Setup |
| --- | --- | --- |
| Workers + Static Assets | The app and `public/` | none; `cf deploy` |
| D1 (`DB`) | Content, auth, rate limits | create the database, set its id in `cloudflare.config.ts` |
| KV (`SETTINGS`) | Site settings | create the namespace, set its id |
| R2 (`MEDIA_R2`) | Media files | enable R2 on the account, create a bucket, set its name |
| Turnstile | Bot check of the public forms | create a widget, set `TURNSTILE_SITE_KEY` (var) and `TURNSTILE_SECRET_KEY` (secret) |
| Workers secrets | `BETTER_AUTH_SECRET`, SMTP, Turnstile | `cf workers secrets update` |
| Images (Transformations) | Responsive media images, only with `IMAGE_TRANSFORMATIONS=1` | zone feature, needs a custom domain |

Mail goes out through your own SMTP server (`cloudflare:sockets`), not a Cloudflare email product; port 25 is blocked, 587/465 work. Local development emulates the bindings. Not used: Durable Objects, Queues, Workers AI, Pages, Email Routing.

1. Create/configure D1, R2, KV bindings in `cloudflare.config.ts` (set real ids).
2. Set secrets/vars (`cf workers secrets update <NAME> --worker celld-cms`).
3. Apply migrations: `pnpm db:migrate:remote`.
4. Deploy: `pnpm deploy`.

## Notes

- Keep caches/headers in mind: anonymous public pages revalidate by default, authenticated responses are private; assets follow `public/_headers`.
- Apply all migrations (through `0013`) before relying on SEO/scheduling/revisions/media-meta features.
