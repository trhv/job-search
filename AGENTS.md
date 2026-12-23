# AGENTS.md

This file provides guidance to AI agents when working with code in this repository.

## Tickets (Trello)

Whenever referencing, looking up, creating, or updating tickets/tasks for this
project, always use the **Job Search** Trello board as the source of truth:

- **Board:** `Job Search`
- **URL:** https://trello.com/b/PgwTQ2uN/job-search
- **Board ARI:** `ari:cloud:trello::board/workspace/6af36d9784ddb105dadd5adb/6af36f16af157074b2818bc1`
- **Workspace:** `Private` (`ari:cloud:trello::workspace/6af36d9784ddb105dadd5adb`)
- **Lists:** `ToDo`, `In Progress`, `Done`
- **Title convention:** Job search tasks include `[Job Search]` in the card title.

## Status

Feature list, per-feature status, and build order live in `FEATURES.md` — the
single source of truth. Update it when a feature or sub-feature lands.

Design specs for past features live in `docs/superpowers/specs/`. `README.md`
is the untouched create-next-app boilerplate — ignore it.

## Repo purpose

Personal job-search app: application tracker, job discovery, resume/cover-letter
generation, and interview prep, built one feature at a time.

- `FEATURES.md` — feature list, status, and build order
- `TECH_DECISIONS.md` — locked-in stack decisions for the whole app

## Getting started (fresh clone)

1. `pnpm install` (needs pnpm — package.json pins `pnpm@11.25.0`; corepack
   handles this automatically if enabled, else `npm i -g pnpm`)
2. `pnpm dev`
3. open http://localhost:3000

No env vars, no DB setup — `data/*.json` files auto-create on first
read/write. Note the data files are tracked in git, so running the app locally
produces diffs in `data/` — don't stage those unless intended.

## Commands

- `pnpm dev` — run dev server (http://localhost:3000)
- `pnpm build` / `pnpm start` — production build / run
- `pnpm lint` — ESLint
- `pnpm test` — run all tests (Vitest, single run, not watch)
- `pnpm test <path>` — run one test file, e.g. `pnpm test lib/tracker/storage.test.ts`
- `pnpm test -t "<name>"` — run tests matching a name

## Locked-in stack (see TECH_DECISIONS.md for full detail)

- Next.js (App Router, TypeScript) — single app, frontend + API routes, local-only, no auth
- Storage: flat JSON files under `data/`, no schema validation library (plain TS types, trust the data)
- pnpm, Vitest
- Tailwind CSS + shadcn/ui, `@dnd-kit/core` for the tracker's drag-and-drop kanban board

## Build order

See `FEATURES.md` for what's next. Each sub-project gets its
own design/spec before implementation (see superpowers:brainstorming
workflow used for prior features).

## Architecture

Each feature is a vertical slice under `lib/<feature>/`, with three layers:

- `storage.ts` — reads/writes one JSON file in `data/`. Every function takes an
  optional `filePath` override (defaults to the real data file), which is how
  tests isolate themselves (write to a temp dir instead of mocking). A missing
  file is initialized to `[]`; malformed JSON throws rather than silently
  discarding data.
- `service.ts` — business logic (sorting, timestamps, stage-history tracking,
  ID generation via `randomUUID()`). Also takes an optional `filePath`, passed
  straight through to storage.
- `types.ts` — plain TS types for the entity plus an `Input` variant (omits
  `id`/`createdAt`/`updatedAt`).

`app/api/<feature>/route.ts` (+ `[id]/route.ts`) are thin wrappers calling the
service layer and returning `NextResponse.json(...)`. Pages under `app/<feature>/`
and components under `components/<feature>/` consume those API routes. Route
tests (`app/api/**/route.test.ts`) are the exception to the no-mocking rule:
they `vi.mock` the feature's service module and test only request
parsing/status codes. `@/` resolves to the repo root (tsconfig + vitest).

Adding a top-level feature: new slice in `lib/`, API routes, page, components,
and an entry in `NAV_TABS` (`lib/nav-tabs.ts`).

Feature-specific quirks:
- Links (`lib/links/metadata.ts`) fetch the target URL server-side on create
  and on `POST /api/links/[id]/refetch`, scraping OpenGraph tags with cheerio
  (5s timeout, returns `null` on any failure → `fetchFailed`). A user-set title
  is preserved via `titleIsCustom`.
- Watchlist logos (`lib/watchlist/logo.ts`) are scraped from `websiteUrl` on
  create, and on update only if the website changed or no logo exists yet
  (15s timeout, reads only `<head>`). `logoUrl` is server-owned — client values
  are dropped. `POST /api/watchlist/logos` backfills missing ones.
- Company research is keyed by `companyName`, not a UUID
  (`/api/company-research/[companyName]`, upsert semantics).
- Technical QA image uploads (`/api/technical-qa/upload`) write to
  `public/uploads/technical-qa/` and return a public URL; entries have a
  detail page at `app/technical-qa/[id]/`.

There is no database and no ORM — cross-feature references are plain string IDs
(e.g. `InterviewRound.trackerEntryId` points at a `TrackerEntry.id`). Nothing
enforces referential integrity; consumers that join across features (e.g.
`lib/dashboard/service.ts`) do it themselves by reading multiple JSON files and
building lookup maps in memory (see `getDashboardSummary`).

Interview Prep is nested under the tracker entry it belongs to: routed at
`app/interview-prep/[trackerEntryId]/`, not listed in top-level nav
(`lib/nav-tabs.ts`) — it's reached from a tracker entry, not the nav bar.

The Dashboard (`lib/dashboard/service.ts`) is purely a read-side aggregator: it
imports the `service`/`storage` list functions of every other feature, computes
stage counts, upcoming interviews (next 7 days), and a weekly digest (last 7
days), and returns one `DashboardSummary`. It owns no data of its own.
