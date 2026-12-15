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

Added outside the original plan: Links, Tips, Themes, Markdown File Viewer, CV PDF Viewer.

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
- [ ] Resume attachment: attach/upload tailored resume version per application to track what was sent to whom
- [ ] Stage conversation history: save and view transcripts/notes per stage to preserve context throughout the pipeline

## 2. Interview Prep — `lib/interview-prep/`, `lib/company-research/`

- [x] Rounds per tracker entry: type, date, interviewer name, notes
- [x] Post-interview retro
- [~] Company research snapshot — free-text notes only (no structured funding/news/culture fields)
- [ ] Link QA entries to specific rounds
- [ ] Pre-interview / phone-call company prep skill: agent skill that prepares a tailored company brief before an interview or phone call

## 3. QA Bank — `lib/behavioral-qa/`, `lib/technical-qa/`

- [x] Behavioral + technical questions, tagged
- [x] Technical entries: diagram image upload, detail page
- [ ] Behavioral entries: change view when selecting a question (currently opens a modal dialog)
- [ ] Filter by tags in Behavioral QA and Technical QA tabs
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
- [x] Tags + filter by tag — optional normalized `tags?: string[]`, editable in the add/edit dialog, clickable tag badges on cards/rows, and tag filter chip bar above the list (disables drag-and-drop reorder while filtered)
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

## Markdown File Viewer — `lib/markdown/`

- [x] Dedicated in-app Markdown file viewer (`/markdown`)
  - Workspace markdown files: automatic discovery and safe reading of repository `.md` files (`README.md`, `CLAUDE.md`, `FEATURES.md`, `docs/**/*.md`) with path traversal guards
  - Uploaded/custom library: upload `.md` files or paste markdown documents stored in `data/markdown-docs.json`
  - Two-panel layout: sidebar with live search/filter, categorized document list with size and date badges, and deletion for custom docs
  - Rich reader pane: zero-dependency React Markdown renderer supporting GFM tables, task lists, code blocks with language badge and copy button, blockquotes, headings, and links in both light and dark themes
  - Raw / Preview view mode toggle and one-click copy of raw content

## CV PDF Viewer — `lib/cv/`

- [x] Dedicated in-app CV PDF viewer (`/cv`)
  - Reads `.pdf` files directly from `data/cv/` (including nested subfolders) with path-traversal guards and `no-store` caching so newly added PDFs show up immediately
  - Two-panel layout: left sidebar listing PDFs with live search, file sizes, and a Refresh button; right pane rendering the selected PDF inline via the browser's native PDF viewer with Open in Tab and Download actions

## Ideas / backlog

<!-- Add new feature ideas here before they get a spec. -->

- **Stage conversation history & transcripts per application**:
  - Ability to paste, save, and view transcripts and conversation notes per application stage (e.g., recruiter screen, technical interviews, offer negotiation).
  - Keeps a chronological history of conversations associated with each stage for reference throughout the hiring process.

- **Resume attachment & version tracking per application**:
  - Attach/upload the specific resume file (PDF, DOCX) directly to a tracker application entry.
  - Support adjusting/tailoring resumes per application while maintaining a historical record of exactly what was sent to which company.
  - Ability to view, download, or reference the attached resume directly from the tracker card or entry dialog.

- **Pre-interview / phone-call company prep skill**:
  - Create an agent skill that prepares a focused brief about a company ahead of an interview or phone screen.
  - Pull together company overview, product/domain, tech stack, recent news, role alignment, and tailored questions to ask, reusing any existing notes from the tracker, watchlist, and company research data.

- **Tag filtering in Behavioral & Technical QA tabs**:
  - Add a tag filter bar above the question list in both Behavioral QA and Technical QA tabs, populated from tags currently in use.
  - Support toggling one or more tags (plus clicking tag badges on entries and a "Clear" action) to narrow the displayed questions.

- **Behavioral QA: change view when selecting a question**:
  - Replace/redesign the current view shown when selecting a behavioral question (currently a `BehavioralViewDialog` modal) with an improved reading/detail view for long answers.
