<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Gaza Memory (ذاكرة غزة) — Agent Instructions

Bilingual (Arabic-first, RTL + English LTR) platform for documenting testimonies.
Stack: Next.js 16 App Router (full-stack) · PostgreSQL + Prisma 7 · next-intl ·
Tailwind v4 · shadcn/ui (Radix, RTL) · Zod 4 · Vitest.

Design source: Figma file `70S04uzUPTcjaZzn1soID5`, page "Design system".

## Architecture

```text
src/
├── app/[locale]/        # routes only: thin pages/layouts composing feature code
├── app/api/             # route handlers (not localized)
├── features/<feature>/  # one folder per feature
│   ├── schemas.ts       # Zod input validation (shared by client + server)
│   ├── queries.ts       # server-only reads (import "server-only")
│   ├── actions.ts       # "use server" mutations
│   └── components/      # feature UI
├── components/ui        # shadcn primitives, restyled to the Figma design system
├── components/shared    # cross-feature UI (Logo, ChoiceCard, LocaleSwitcher…)
├── components/icons     # Iconly set from Figma (generated) + <Icon />
├── components/layout    # header, footer, shells
├── i18n/                # next-intl routing, request config, navigation
├── lib/                 # db, env, utils, fonts, action-result
├── styles/tokens.css    # primitive tokens (1:1 with Figma)
├── styles/theme.css     # semantic tokens (what components use)
└── proxy.ts             # locale routing
messages/{ar,en}.json    # all user-facing copy
prisma/schema.prisma     # data model — the source of truth for the database
```

## Rules

- **Features don't import from other features.** Shared code moves to
  `components/shared` or `lib`.
- **Design tokens**: components use semantic classes only (`bg-primary`,
  `text-muted-foreground`, `border-input`, `bg-primary-hover`…). Raw palette
  steps (`bg-primary-500`) and hex values are for `styles/` and the
  design-system showcase only. New role → add it to `theme.css` and expose it
  in the `@theme inline` block in `globals.css`.
- **Typography**: `text-display-{5xl…lg}`, `text-base`, `text-xs-1`, `text-xs-2`
  (Figma scale). Fonts: Noto Sans Arabic + Noto Sans, picked per locale.
- **Radius**: `rounded-md` = 12px (buttons, tiles), `rounded-lg` = 16px (inputs, cards).
- **Icons**: `<Icon name="send" />` only — no new icon libraries. Directional
  icons flip in RTL automatically. `iconly.tsx` is generated; don't edit by hand.
- **i18n**: no hard-coded copy — add keys to _both_ `messages/ar.json` and
  `messages/en.json` (a test enforces parity). Use `Link`/`useRouter` from
  `@/i18n/navigation`, never `next/link` inside `[locale]`.
- **RTL**: logical utilities only (`ps/pe/ms/me/start/end`, `text-start`).
  Emails, numbers and IDs render with `dir="ltr"` and the `tabular` utility.
- **Mutations**: Zod-parse → authorize → mutate → `revalidatePath` → return
  `ActionResult` (`lib/action-result.ts`). Forms use `useFormAction`.
- **Database**: Neon Postgres (project linked via `.neon`, config in `neon.ts`). Import `db` from `@/lib/db` (server only) — it uses the pooled `DATABASE_URL`; migrations use `DATABASE_URL_UNPOOLED`. Schema changes go in
  `prisma/schema.prisma`, then `npm run db:migrate`. The client is generated
  into `src/generated/prisma` (gitignored).
- `/[locale]/design-system` is the living style guide (dev only) — add new
  shared components there.

## Checks before handing off

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```
