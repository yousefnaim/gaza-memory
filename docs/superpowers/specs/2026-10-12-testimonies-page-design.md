# صفحة الشهادات — Design / Plan

Figma: file `70S04uzUPTcjaZzn1soID5`, node `203:10298`.

## Scope

- `/[locale]/testimonies`: hero with search + quick-filter chips, result count + sort, sidebar filters
  (place / type / date, with facet counts, reset), featured story, 4-col grid, pagination, CTA, footer.
- `/[locale]/testimonies/[id]`: simple detail page (target of "قراءة الشهادة").
- Bookmarks: stored per user; guests are sent to sign in.
- Out of scope: submit-testimony form (CTA keeps pointing at `/share`).

## Data

- Prisma `Testimony` (+ enums) and `Bookmark`; seed from the existing fixtures + Figma cards.
- `queries.ts` moves from fixtures to Prisma; return shapes stay; adds `q`, `date`, `verification`,
  multi-value filters, `featured` and facet counts.
- `/api/testimonies` accepts the new params. Map page keeps working (single values still valid).

## Backend rules

- Mutation `toggleBookmark`: Zod → authorize (`isActive`) → mutate → revalidate → `ActionResult`.

## Frontend rules

- Semantic tokens only, logical RTL utilities, copy in both `messages/*.json`, `<Icon>` / existing svgs.
- Filters / sort / page live in the URL.

## Verify

`typecheck`, `lint`, `build`, visual compare to the Figma screenshot. No new test suites (requested).
