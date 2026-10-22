# Features

Feature list and status for the job-search app. Originally brainstormed
2026-09-03; status reflects the code as of 2026-10-08.

Legend: `[x]` done · `[ ]` not started · `[~]` partial

## Build order

1. [x] Application Tracker (core)
2. [x] Interview Prep
3. [x] QA Bank
4. [ ] Doc Generation ← next
5. [ ] Job Discovery
6. [x] Company Watchlist
7. [x] Cross-cutting (Dashboard)

Added outside the original plan: Links, Tips, Themes.

Rationale: Tracker is the foundation — other features attach data to
tracker entries. Doc Generation needs job description context, which lives
in tracker entries. Job Discovery is most complex (scraping, external APIs,
brittle integrations) and least urgent since applications are submitted
manually. Cross-cutting features pull data from all others.

## 1. Application Tracker — `lib/tracker/`

- [x] Pipeline stages: Applied → Screen → Interview → Offer → Rejected/Ghosted, timestamped per stage (`stageHistory`)
- [x] Drag-and-drop kanban board
- [x] Tags: work mode, company size, tech stack, referral source
- [ ] Auto-ghost flag: no update after N days
- [ ] Contact log: recruiter/HM name, email, LinkedIn, last contact date
- [ ] Reminders: follow-up due, thank-you note due
- [ ] Comp tracking: offer side-by-side compare
- [ ] Funnel analytics: conversion rate/stage, time-in-stage, response rate by channel
- [ ] Email import: auto-create entry from "thank you for applying" emails

## 2. Interview Prep — `lib/interview-prep/`, `lib/company-research/`

- [x] Rounds per tracker entry: type, date, interviewer name, notes
- [x] Post-interview retro
- [~] Company research snapshot — free-text notes only (no structured funding/news/culture fields)
- [ ] Link QA entries to specific rounds

## 3. QA Bank — `lib/behavioral-qa/`, `lib/technical-qa/`

- [x] Behavioral + technical questions, tagged
- [x] Technical entries: diagram image upload, detail page
- [ ] Confidence/difficulty rating per question, surface weak ones

## 4. Doc Generation

- [ ] Resume variant per job, ATS-style keyword match score
- [ ] Cover letter draft from job description + base resume
- [ ] Version history per company
- [ ] One-click PDF export

## 5. Job Discovery

- [ ] Aggregated feed: LinkedIn, Greenhouse, Lever, AngelList, etc.
- [ ] Dedupe same posting across boards
- [ ] Match score vs profile/skills
- [ ] Alerts on new posting from watchlist companies
- [ ] Salary estimate enrichment
- [ ] Auto-poll boards on schedule

## 6. Company Watchlist — `lib/watchlist/`

- [x] Pre-application list: website/careers URLs, why-interested, notes
- [x] Manual ordering — stored array order is the display order; new entries go to the bottom. Cards/Rows layout toggle (remembered in `localStorage`); drag-and-drop reorder in Rows view only (`@dnd-kit/sortable`), saved via `PUT /api/watchlist/order` (rejects id sets that don't match exactly). Replaced the old priority tier, which was removed
- [x] Company logo on each card — scraped server-side from `websiteUrl` on create/update (apple-touch-icon → largest icon → og:image → `/favicon.ico`), stored as `logoUrl`; initials fallback; `POST /api/watchlist/logos` backfills entries missing one
- [ ] Promote → tracker pipeline on apply

## 7. Dashboard — `lib/dashboard/`

- [x] Stage counts, active pipeline count
- [x] Upcoming interviews (next 7 days)
- [x] Weekly digest (last 7 days: stage changes, new rounds)
- [x] Local-first, no auth

## Links — `lib/links/`

- [x] Saved URLs with OpenGraph preview (title, description, image), refetch
- [x] Custom title editing
- [ ] Tags + filter by tag
  - `LinkEntry.tags?: string[]` (optional, no migration); normalized on save: trim, lowercase, dedupe, drop empty
  - `POST /api/links` accepts `tags`; `PATCH /api/links/[id]` accepts `title` and/or `tags` (at least one; `tags` must be a string array, else 400)
  - Create form: "Tags (comma-separated)" input; cards show tag chips (click to filter) and an inline tag-edit button
  - Filter chip bar above cards built from all tags in use, plus "Clear"; client-side, multi-select matches ANY selected tag (OR); empty state "No links match these tags"
  - Tests: service normalization, title kept on tags-only update, route validation, pure `filterByTags` helper

## Tips — `lib/tips/`

- [x] Tips with title, content, optional category

## Themes

- [x] Light and dark themes with a sun/moon toggle in the nav (`components/theme-toggle.tsx`); always loads dark, choice not persisted

## Ideas / backlog

<!-- Add new feature ideas here before they get a spec. -->
