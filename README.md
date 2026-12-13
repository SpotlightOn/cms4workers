# cms4workers

[![Deploy][deploy-badge]][deploy-link]
[![Check][check-badge]][check-link]
[![Test][test-badge]][test-link]
[![CodeQL][codeql-badge]][codeql-link]
[![Socket][socket-badge]][socket-link]
[![License: MIT][license-badge]][license-link]

[![Cloudflare Workers][workers-badge]][workers-link]
[![React][react-badge]][react-link]
[![Vite][vite-badge]][vite-link]
[![TypeScript][typescript-badge]][typescript-link]

CMS for Cloudflare Workers unsing [hono framework}(https://hono.dev/) with D1 auth (Better Auth), a React Admin + Puck CMS, typed content entries, media, navigation, search, feeds, and SEO-aware public rendering.

![Screenshot](docs/screenshot.avif)

## Quick start

```sh
pnpm install
cp .dev.vars.example .dev.vars
pnpm auth:secret
pnpm db:migrate
pnpm dev
```

- Local: `pnpm dev` → http://127.0.0.1:8787
- Checks: `pnpm typecheck && pnpm test`

## Documentation

| Topic | Page |
| --- | --- |
| Architecture & routing | [docs/routing.md](docs/routing.md) |
| CMS, content model, editor, preview, SEO, revisions | [docs/cms.md](docs/cms.md) |
| Auth, roles, access | [docs/auth.md](docs/auth.md) |
| Database & migrations | [docs/database.md](docs/database.md) |
| Deployment & environment | [docs/deployment.md](docs/deployment.md) |
| Testing | [docs/testing.md](docs/testing.md) |
| Runbooks | [docs/runbooks/](docs/runbooks/) |
| Roadmap / backlog | [docs/TODO.md](docs/TODO.md) |

## License

MIT – see [LICENSE](LICENSE).

[deploy-badge]: https://github.com/SpotlightOn/cms4workers/actions/workflows/deploy.yml/badge.svg?branch=main
[deploy-link]: https://github.com/SpotlightOn/cms4workers/actions/workflows/deploy.yml
[check-badge]: https://github.com/SpotlightOn/cms4workers/actions/workflows/check.yml/badge.svg?branch=main
[check-link]: https://github.com/SpotlightOn/cms4workers/actions/workflows/check.yml
[test-badge]: https://github.com/SpotlightOn/cms4workers/actions/workflows/test.yml/badge.svg?branch=main
[test-link]: https://github.com/SpotlightOn/cms4workers/actions/workflows/test.yml
[codeql-badge]: https://github.com/SpotlightOn/cms4workers/actions/workflows/codeql.yml/badge.svg?branch=main
[codeql-link]: https://github.com/SpotlightOn/cms4workers/actions/workflows/codeql.yml
[socket-badge]: https://github.com/SpotlightOn/cms4workers/actions/workflows/socket.yml/badge.svg?branch=main
[socket-link]: https://github.com/SpotlightOn/cms4workers/actions/workflows/socket.yml
[license-badge]: https://img.shields.io/badge/license-MIT-blue.svg
[license-link]: #license
[workers-badge]: https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white
[workers-link]: https://workers.cloudflare.com/
[react-badge]: https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black
[react-link]: https://react.dev/
[vite-badge]: https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white
[vite-link]: https://vite.dev/
[typescript-badge]: https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white
[typescript-link]: https://www.typescriptlang.org/
