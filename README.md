# ذاكرة غزة · Gaza Memory

A platform to document testimonies and stories and keep them safe.
Arabic-first (RTL) with English, built on Next.js 16, PostgreSQL + Prisma, and a
design system taken from the project's Figma file.

## Getting started

Requirements: Node 22+, Docker (for the local database).

```bash
npm install            # also generates the Prisma client
cp .env.example .env   # adjust if needed
npm run db:up          # Postgres on localhost:5433
npm run db:migrate     # apply migrations
npm run dev
```

- App: http://localhost:3000 (redirects to `/ar`)
- Design system: http://localhost:3000/ar/design-system (development only)
- Health check: http://localhost:3000/api/health

## Scripts

| Script                        | What it does                               |
| ----------------------------- | ------------------------------------------ |
| `dev` / `build` / `start`     | Next.js                                    |
| `lint` / `typecheck` / `test` | ESLint, TypeScript, Vitest                 |
| `format` / `format:check`     | Prettier (+ Tailwind class sorting)        |
| `db:up` / `db:down`           | Start / stop the local Postgres container  |
| `db:migrate` / `db:deploy`    | Create + apply migrations / apply in prod  |
| `db:generate` / `db:studio`   | Regenerate the client / open Prisma Studio |

Conventions for contributors (and coding agents) live in [AGENTS.md](AGENTS.md).
