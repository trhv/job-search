# QA Bank — Design

Date: 2026-09-06
Feature: #3 in FEATURES.md build order (after Application Tracker, Company Watchlist)

## Purpose

Personal bank of interview questions and answers, tagged freeform (company/role/topic),
for prep review. Standalone — no dependency on Tracker or Watchlist entries.

## Scope decisions (from brainstorming)

- No behavioral/technical type split — every entry is just a question + answer pair.
- No confidence/difficulty rating, no "surface weak ones" sorting.
- No link to tracker entries — tags are freeform strings only (e.g. `system-design`,
  `behavioral`, `orca-ai`).

These simplify the original FEATURES.md description ("behavioral/technical, tagged,
confidence rating") down to the smallest useful version: a tagged Q&A list.

## Data model

`lib/qa-bank/types.ts`

```ts
export type QAEntry = {
  id: string
  question: string
  answer: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export type QAEntryInput = Omit<QAEntry, 'id' | 'createdAt' | 'updatedAt'>
```

Storage file: `data/qa-bank.json`, flat JSON array — same convention as
`data/tracker.json` and `data/watchlist.json`.

## Backend

Mirrors `lib/tracker/` structure exactly:

- `lib/qa-bank/storage.ts` — `readAll(filePath?)` / `writeAll(entries, filePath?)`.
  Creates the file with `[]` on first read if missing (ENOENT). Throws on malformed JSON.
- `lib/qa-bank/service.ts`
  - `listEntries(filePath?)` — newest first (sort by `createdAt` desc, same as tracker).
  - `createEntry(input, filePath?)` — generates `id` (`randomUUID()`), sets
    `createdAt`/`updatedAt` to now.
  - `updateEntry(id, input, filePath?)` — merges fields, bumps `updatedAt`. Returns
    `null` if id not found.
  - `deleteEntry(id, filePath?)` — returns `true`/`false` for found/not-found.
- API routes: `app/api/qa-bank/route.ts` (GET list, POST create) and
  `app/api/qa-bank/[id]/route.ts` (PATCH update, DELETE), mirroring tracker's route
  handlers.

## Frontend

- New nav tab "QA Bank" in `lib/nav-tabs.ts` / `components/app-nav.tsx`.
- `app/qa-bank/page.tsx` — flat list view (no kanban board, unlike Tracker).
  - Tag filter chips above the list, derived from the set of tags across all entries;
    clicking a chip filters the list to entries containing that tag (single-select,
    toggle off to clear).
  - Each list row shows question (truncated), tags, and expands or opens a dialog to
    show the full answer.
- `components/qa-bank/qa-entry-list.tsx` — renders filtered entries.
- `components/qa-bank/qa-form-dialog.tsx` — add/edit dialog: question (textarea),
  answer (textarea), tags (comma-separated input, same pattern as tracker's
  `techStack` input).
- Delete via confirm + button on each row, matching tracker's delete pattern.

## Testing

- `lib/qa-bank/storage.test.ts` — mirrors `lib/tracker/storage.test.ts`: empty-file
  init, round-trip write/read, throws on malformed JSON.
- `lib/qa-bank/service.test.ts` — mirrors `lib/tracker/service.test.ts`: create sets
  timestamps/id, list sorts newest first, update merges fields and bumps `updatedAt`,
  update on unknown id returns `null`, delete removes entry, delete on unknown id
  returns `false`.

## Out of scope (explicitly deferred)

- Linking QA entries to Interview Prep rounds (Interview Prep feature was skipped for
  now — see build order).
- Confidence/difficulty ratings and any "weak questions" surfacing logic.
- Behavioral vs. technical structured fields (STAR format etc).
