# ذاكرة غزة · Gaza Memory

A platform to document testimonies and stories and keep them safe.
Arabic-first (RTL) with English, built on Next.js 16, Neon Postgres + Prisma, and a
design system taken from the project's Figma file.

## Getting started

Requirements: Node 22+ and the [Neon CLI](https://www.npmjs.com/package/neon) (`npm i -g neon`).

```bash
npm install          # also generates the Prisma client
neon login
neon link --project-id round-wildflower-28857625 --branch production -y   # writes .env
npm run db:migrate   # apply migrations (uses DATABASE_URL_UNPOOLED)
npm run dev
```

For feature work, use your own Neon branch instead of `production`:
`neon checkout <name>` (see `neon.ts` for branch policy).

- App: http://localhost:3000 (redirects to `/ar`)
- Design system: http://localhost:3000/ar/design-system (development only)
- Health check: http://localhost:3000/api/health

## Scripts

| Script                        | What it does                               |
| ----------------------------- | ------------------------------------------ |
| `dev` / `build` / `start`     | Next.js                                    |
| `lint` / `typecheck` / `test` | ESLint, TypeScript, Vitest                 |
| `format` / `format:check`     | Prettier (+ Tailwind class sorting)        |
| `db:migrate` / `db:deploy`    | Create + apply migrations / apply in prod  |
| `db:generate` / `db:studio`   | Regenerate the client / open Prisma Studio |

Conventions for contributors (and coding agents) live in [AGENTS.md](AGENTS.md).
