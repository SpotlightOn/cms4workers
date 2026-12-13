# Environments & secrets (runbook)

## Local development

- Copy `.dev.vars.example` to `.dev.vars` (gitignored). `cf dev` reads `.dev.vars`.
- Generate auth secret: `pnpm auth:secret` → set `BETTER_AUTH_SECRET`.
- Without SMTP config, auth/contact mails go to dev logs (no real delivery).
- Turnstile test keys in `.dev.vars.example` always pass (development/testing).

## Bindings (`cloudflare.config.ts`)

| Binding | Type | Purpose |
| --- | --- | --- |
| `DB` | D1 | Application/auth data (`--dir drizzle`) |
| `MEDIA_R2` | R2 | Media file storage |
| `SETTINGS` | KV | Site settings (home, hierarchical URLs, site name, etc.) |

Replace placeholder `database_id`, R2 bucket name/id, and KV namespace id for deployed Cloudflare targets.

## Variables / secrets

| Name | Kind | Notes |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | secret | Required; signing/session security |
| `BETTER_AUTH_URL` | var (optional) | Public origin; request origin used if unset |
| `ADMIN_EMAILS` | var (optional) | Comma-separated emails granted admin role on sign-up |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | secret/vars | Mail transport (port 465 implicit TLS, others STARTTLS) |
| `SMTP_TO` | var/secret | Contact mail recipient (as configured) |
| `TURNSTILE_SITE_KEY` | var (public) | Contact/form widget |
| `TURNSTILE_SECRET_KEY` | secret | Server-side Turnstile verification |
| `IMAGE_TRANSFORMATIONS` | var | Feature flag/config (see project usage) |

## Cloudflare

- Configure bindings in `cloudflare.config.ts`.
- Set secrets: `cf workers secrets update <NAME> --worker celld-cms` (and vars as appropriate).
- After config changes: `pnpm exec cf workers types`.
- Deploy flow: `pnpm db:migrate:remote` → `pnpm deploy`.

## Safety

- Never commit `.dev.vars` or real secrets.
- Rotate secrets if exposed; update all targets.
- Rate-limit and Turnstile settings affect abuse protection (see `docs/auth.md`).
