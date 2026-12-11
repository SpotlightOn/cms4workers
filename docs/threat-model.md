# Threat model: cms4workers
<!-- threat-model-format: 1 -->

Draft written by an agent from the code; no owner has reviewed it yet. Statements marked
`(assumed)` are derived from the code, not stated by the owners.

## System
One Cloudflare Worker (Hono) that serves a CMS: server-rendered public pages, an
editor-only React Admin + Puck SPA, and a JSON API. Data lives in D1 (content, auth,
rate limits), R2 (media) and KV (site settings). Single-tenant per deployment and
internet-facing `(assumed)`. `src/` is the Worker, `public/` is served as static
assets; `test/`, `e2e/`, `docs/`, `scripts/` and `drizzle/` do not ship.

## Principals
- P1 Anonymous visitor: anyone on the internet. Controls every field of the public
  request: path and query, form bodies of `/contact`, `/api/contact`, `/api/form`,
  `/api/search`, cookies it sends, multipart uploads only where a route accepts them.
  Trusted for: nothing.
- P2 Registered user (`user` role): P1 plus a confirmed address and a session.
  Controls its own profile fields. Trusted for: reading its own session data only.
- P3 Editor (`editor` role, `page:write`): P2 plus content authoring. Controls entry
  bodies (Puck JSON, rich-text HTML), titles, slugs, media uploads, taxonomies, terms
  and menus. Trusted for: its own content and the shared editorial data.
- P4 Administrator (`admin` role): P3 plus all entries, media, users, roles and site
  settings. Trusted for: everything in the deployment.
- P5 Content visitor's browser: the browser that renders stored content (P1, P3, P4).
  It is the target of stored script, not a source of input.
- P6 Operator/deployer: controls `wrangler.jsonc`, secrets, the SMTP server and the
  Cloudflare account. Trusted for: the deployment configuration.
- P7 Stored content: Puck JSON and HTML written by P3 and rendered later. Semi-trusted:
  it is attacker-influenced data for every reader of the page.

## Assets
- A1 Admin session and account control (takeover of P4).
- A2 Site-wide content integrity: menus, pages, settings, published output.
- A3 Media objects in R2 and their public URLs.
- A4 User accounts, password verifiers, OTP codes, contact messages (PII).
- A5 Outbound mail identity and SMTP credentials (spam, phishing, cost).
- A6 Availability of the Worker, D1 and the mail path.

## Wanted
- W1 Script execution from stored content in another principal's browser
  (P3 -> P4/P5, or P1 -> P6 via form fields). Where: S1, S4, S5.
- W2 Privilege escalation or auth bypass across roles (P1/P2 -> P3/P4).
  Where: S2, S3.
- W3 Cross-author or cross-tenant read/write of entries and media
  (P3 -> another P3's data). Where: S3.
- W4 File handling: type confusion, path handling, SSRF in uploads and serving.
  Where: S5.
- W5 Abuse of unauthenticated flows: mail flooding, password or OTP guessing.
  Where: S2, S8.
- W6 Secret exposure in responses, logs or committed configuration.
  Where: S2, S6, S7.

## Not wanted
<!-- Empty: no owner has closed a class as accepted risk yet. -->

## Validation
- V1 A finding names the request, the principal that sends it, the handler path and
  the sink, with repository-relative file and symbol.
- V2 Local checks run with `pnpm test` (Vitest + Miniflare) or a bounded harness; a
  check that needs a running server is run by the owner, not by an agent.
- V3 An XSS finding shows the payload, where it is stored, which principal's browser
  executes it, and what the script can do there. An unescaped string alone is not a
  finding, and the CSP on the response is part of the impact.
- V4 Deployment facts that the repository does not show (proxy headers, CDN caching,
  secrets, SMTP, Cloudflare settings) are reported as needing validation, never assumed.

## Surfaces
### S1 Public content delivery
- paths: `src/web/pages/**`, `src/web/home/**`, `src/web/contact/**`, `src/web/search/**`, `src/web/feed/**`, `src/web/sitemap/**`, `src/web/emojis/**`, `src/layout/**`, `src/components/**`, `src/lib/puck/**`, `src/lib/teaser.ts`, `src/lib/blog.ts`, `src/lib/sanitize.ts`, `src/lib/form-block.tsx`, `src/lib/contact-form.tsx`
- reached by: P1, P5
- input: URL path and query, stored entry title/body/meta, menu labels, settings.
- invariants:
  - I1 Only entries that are published and due render; drafts, future entries and
    `noindex` entries stay out of listings, feed, sitemap and search.
    Enforced: `src/web/admin/entries/backend.ts` `isPublicEntry`, `publicEntryCondition`.
  - I2 Rich-text HTML is passed through `sanitizeHtml` before it is emitted.
    Enforced: `src/lib/puck/render.tsx` `renderRichText`, `src/lib/sanitize.ts`.
  - I3 Every value interpolated into markup goes through an escaper or JSX.
    Enforced: `src/lib/puck/render.tsx` `esc`, `src/lib/teaser.ts` `escapeHtml`.
- sinks: `dangerouslySetInnerHTML` in `src/web/pages/view.tsx` and
  `src/layout/default.tsx`, style attributes, `href`/`src` of blocks.

### S2 Auth pages and Better Auth API
- paths: `src/web/auth/**`, `src/web/api/auth.ts`, `src/lib/auth/**`, `src/lib/mail.ts`, `src/lib/smtp.ts`
- reached by: P1, P2, P5
- input: sign-up and sign-in forms, OTP codes, email addresses, session cookies.
- invariants:
  - I4 Password verifiers are PBKDF2-SHA256 with 600k rounds, a random 16-byte salt
    and a constant-time compare. Enforced: `src/lib/auth/password.ts` `hashPassword`, `verifyPassword`.
  - I5 An account is unusable before its address is confirmed; OTP codes expire after
    5 minutes and allow 3 attempts. Enforced: `src/lib/auth/index.ts` `createAuth`
    (emailOTP plugin, `expiresIn: 300`), external `better-auth` OTP routes.
  - I6 Admin at sign-up is granted only to `ADMIN_EMAILS`. Enforced:
    `src/lib/auth/index.ts` `databaseHooks.user.create.before`.
  - I7 The SMTP client refuses a server without STARTTLS and never sends credentials in clear text.
    Enforced: `src/lib/smtp.ts` `runSession`.
- sinks: `signInEmail`, `signUpEmail`, `verifyEmailOTP`, `sendVerificationOTP`,
  `getVerificationOTP`, mail headers and body.

### S3 Admin and editor API
- paths: `src/web/api/**`, `src/web/admin/**`, `src/web/preview/**`, `src/web/admin-spa.tsx`
- reached by: P2, P3, P4
- input: JSON bodies, multipart uploads, query filters/sort/range, path ids, session.
- invariants:
  - I8 A route that declares `access` runs `requireAccess` before its handler.
    Enforced: `src/web/index.ts` `mountRoute`, `src/lib/auth/guard.ts` `requireAccess`.
  - I9 A non-admin actor reads and writes only entries whose `author_id` is its own.
    Enforced: `src/web/admin/entries/backend.ts` `scope`, `src/web/admin/pages/backend.ts` `scope`.
  - I10 User and settings resources need the admin role. Enforced:
    `src/web/api/users/index.ts` `adminAccess`, `src/web/api/settings.ts` `adminAccess`.
  - I11 Ids are parsed, sort fields come from an allowlist, filters are typed before
    they reach the query. Enforced: `src/web/api/ra.ts` `readSort`, `readFilter`, `src/lib/parse.ts` `parseId`.
- sinks: Drizzle queries, revision restore, Better Auth admin API
  (`listUsers`, `setRole`, `banUser`, `removeUser`), R2 upload/delete.

### S4 Admin SPA
- paths: `src/client/**`, `src/web/admin-spa.tsx`, `scripts/build-client.ts`
- reached by: P3, P4
- input: API responses, stored entry content shown in the Puck editor.
- invariants:
  - I12 The SPA bundle is built from `src/client` by `scripts/build-client.ts` and
    served as a static asset; API authorization stays server-side.
    Enforced: `src/web/admin-spa.tsx` `adminSpaRoute`.
- sinks: `dangerouslySetInnerHTML` in `src/client/admin/puck/config.tsx`, `src`/`href`
  props of blocks.

### S5 Media upload and serving
- paths: `src/web/api/media/**`, `src/web/admin/media/**`, `src/web/media-file.ts`
- reached by: P1 (read), P3 (write)
- input: multipart filename, declared MIME type and bytes; R2 key in the URL.
- invariants:
  - I13 A file is served only when its R2 key has a `media` row.
    Enforced: `src/web/admin/media/backend.ts` `findMediaFile`.
- sinks: `R2.put` with the declared content type, `media-file.ts` response with the
  stored content type.

### S6 Forms and outbound mail
- paths: `src/web/api/contact.ts`, `src/web/api/form.ts`, `src/web/form/**`, `src/lib/turnstile.ts`, `src/lib/rate-limit.ts`, `src/lib/mail.ts`
- reached by: P1
- input: name, email, message and free-form fields, Turnstile token.
- invariants:
  - I14 A Turnstile secret is required before a mail is sent; an unconfigured check fails closed.
    Enforced: `src/web/contact/backend.ts` `submitContact`, `src/lib/turnstile.ts` `checkTurnstile`.
  - I15 Contact and form posts are limited per IP in a fixed window.
    Enforced: `src/lib/rate-limit.ts` `checkRateLimit`, `src/web/api/contact.ts`.
  - I16 Contact fields are length-capped and the name is collapsed to one line before it enters a mail header.
    Enforced: `src/web/contact/backend.ts` `normalizeContactMessage`, `sanitizeText`.
- sinks: SMTP `RCPT TO`, `Subject`, message body.

### S7 Data layer
- paths: `src/db/**`, `drizzle/**`
- reached by: S1, S2, S3, S6
- input: all query parameters and stored rows.
- invariants:
  - I17 Queries are built with Drizzle's bound parameters; no request value is interpolated into SQL text.
    Enforced: `src/db/client.ts` `database`, `src/web/admin/media/backend.ts` `escapeLike`.
  - I18 The Worker applies pending migrations before using the schema.
    Enforced: `src/db/migrate.ts` `ensureSchema`.
- sinks: D1 prepared statements, migrations.

### S8 Deployment and configuration
- paths: `wrangler.jsonc`, `.github/workflows/deploy.yml`, `public/_headers`, `auth.config.ts`, `.dev.vars.example`, `src/types.ts`
- reached by: P6
- input: committed config, CI secrets, deployment environment.
- invariants:
  - I19 Secrets arrive as Wrangler secrets; `.dev.vars` is gitignored and only the example is tracked.
    Enforced: `.gitignore`, `.dev.vars.example`.
- sinks: CI deploy step, bindings, static asset headers.

## Global invariants
- G1 State-changing requests from another origin are rejected before their route runs.
  Enforced: `src/lib/middleware/csrf.ts` `csrfMiddleware`.
- G2 Every HTML page rendered through `c.html` carries the CSP and nosniff headers.
  Enforced: `src/lib/middleware/csp.ts` `cspMiddleware`, `src/app.ts` header middleware.
- G3 Session cookies come from Better Auth; no route stores a session in module state.
  Enforced: `src/lib/auth/context.ts` `sessionMiddleware`, `getAuth`.
- G4 Authenticated responses are `private, no-cache`; anonymous ones revalidate.
  Enforced: `src/app.ts` cache middleware.
