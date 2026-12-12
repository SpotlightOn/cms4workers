# Agent notes

- English only: identifiers, comments, UI strings, docs, commit messages. Front-end copy may be
  German only when the site itself is German — ask first.
- Layering: `web/pages/<name>/` (the routes, the view and the backend of one page) -> `components/`
  (the shell and the shared markup) -> `data/`. A page directory holds `index.ts` (the routes),
  `view.tsx` (the markup of the page) and `backend.ts` (the logic of the page, if it needs one).
  Views and `components/` may import types/components from `hono/jsx` (element type from
  `hono/jsx/jsx-runtime`) and local view helpers, never `Hono`, `Request`, or `Response`.
  Markup goes through `renderToString()` in `src/lib/render.ts`; the doctype is added by
  `components/layout.tsx`.
- JSX is configured once in `tsconfig.json` (`jsx: react-jsx`, `jsxImportSource: hono/jsx`).
  Do not introduce React or Preact; `cf dev` and Vitest read it.
- Views must return synchronous strings: `renderToString()` throws on an async JSX tree. A page
  that needs data renders `<Page />` in the route with `c.html()`, which awaits.
- Styles: BEM, one block per sheet in `public/styles/` (the rules of a block never span two
  sheets), declared by the view through the `styles` prop of `renderPage()`, served by the
  asset layer (CSS requests never reach the Worker). No inline `<style>` blocks and no
  `hono/css` — its collector only survives when Hono renders the element, a stringifying view
  loses it (measured).
- Routing: the manifest pattern — each `src/web/<area>/<name>/index.ts` exports `Route { path,
  method, handler, access }`, `src/web/index.ts` mounts the array. Hono's five routers are
  matching strategies, not file routing; file-system routing would mean Honox + a Vite build,
  unverified.
- The `src/web/` directory is the HTTP surface of the Worker, split by area: `home`, `contact`,
  `auth`, `admin`, `emojis`, `pages` (the content pages with a slug), `api`. A page is a
  directory with `index.ts` (the routes), `view.tsx` (the markup) and, if it has logic,
  `backend.ts`.
- After changing `cloudflare.config.ts`: `pnpm exec cf workers types`, then `pnpm typecheck`.
- Never add `@cloudflare/workers-types`; runtime types come from the generated
  `.cloudflare/types/index.d.ts`.
- Run dev servers via pnpm scripts (`pnpm dev`) so `node_modules/.bin` is on `PATH`.
- Never start a dev server or a watch task yourself (`pnpm dev`, `cf dev`). The user runs them and owns the watch. If a check needs a running server, ask for
  one instead of starting it. One-shot commands (`pnpm build`, `pnpm build:client`, `pnpm test`)
  are fine.
- Never run a command that starts a local sandbox of the runtime (`cf d1 raw --local`,
  `cf dev`) — it shows up as a workerd process and a CPU spike. For a question about the
  local database, ask the user to run the query and to paste the result.
- Leave no background processes behind: every process the agent starts is stopped again before
  the agent ends. `cf dev` runs Vite, which keeps a `workerd` child; kill the Vite or `cf` process
  itself, not only the `workerd` one.
- Never `pkill -f <pattern>` where the pattern also matches the agent's own shell command line
  (the shell kills itself, the command ends with SIGTERM). Use a bracket in the pattern
  (`esbuild --servic[e]`) or kill by PID.
- Load `workers-best-practices`, `durable-objects`, `hono` and `cf-cli` at the start of every session.
- Before finishing a change: `pnpm typecheck && pnpm test`.
- Documentation: compact, no prose. Only what the code does not say. No section for a
  self-explanatory feature, no copies of code in the docs. Ask before a new page under `docs/`.
- Route tests use `SELF.fetch` from `cloudflare:test`; page logic is tested as plain functions.
  `SELF` hits the Worker only, so static assets are checked against `pnpm dev`, not in Vitest.
- Playwright (`pnpm exec playwright test`) runs only when the user asks for it in the
  conversation. Never unprompted, never as a check before finishing.
- No `git commit` unless it is explicitly requested in the conversation.
