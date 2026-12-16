# Pre-Interview / Phone-Call Company Prep Skill — Design

Date: 2026-12-15
Feature: Interview Prep (`lib/company-research/`, `.agents/skills/company-prep/`)

## Purpose

Give a senior software engineer a fast, repeatable way to generate a high-signal pre-call company brief focused on answering **"What do you know about us?"** (and asking strong follow-up questions) across both HR/Recruiter phone screens and Hiring Manager / Tech Lead interviews — stored directly inside the Application Tracker's Interview Prep page so it is always available before every round.

## Scope Decisions

- **No schema change to `CompanyResearch`**: Store the generated Markdown brief inside `CompanyResearch.notes` in `data/company-research.json` (keyed by exact `companyName`).
- **No CV integration**: Do not read `data/cv/` or generate a CV-bridge section; keep the brief focused on the company, product, engineering reality, and role/tracker/watchlist context.
- **Preserve user notes**: If a company already has user-written notes in `data/company-research.json`, preserve them verbatim under a `## My Notes` section at the bottom of the brief (and keep `## My Notes` intact on subsequent regenerations).
- **Repo-local skill**: Author the skill at `.agents/skills/company-prep/SKILL.md` (with a symlink at `.claude/skills/company-prep` so both Antigravity CLI and Claude Code discover the same source of truth).
- **Deterministic persistence helper**: Bundle a small helper script (`.agents/skills/company-prep/scripts/save-brief.mjs`) + pure merge helper (`lib/company-research/merge-brief.ts`) so briefs are safely merged and written as valid JSON without clobbering `createdAt` or `## My Notes`.

## Prep Sheet Format (6 Sections)

1. **`## Snapshot`** — 10-second reference table:
   - One-liner (plain English, no marketing fluff)
   - Founded / HQ (+ local R&D office if relevant)
   - Team Size
   - Stage / Funding (or Public ticker)
   - Key Customers
   - Top Competitors & Edge
2. **`## Ready-to-Say Answers`** — speakable bullet points (not verbatim paragraphs):
   - **`### Recruiter / HR (30 sec)`**: plain-English product & pain point, market/stage momentum, why it's interesting.
   - **`### Hiring Manager / Tech Lead (60 sec)`**: shorter on basics, heavier on what is technically hard/interesting, lifecycle tradeoffs, and a natural curiosity hook.
3. **`## What's Actually Hard Technically`** — known tech stack (clearly distinguishing confirmed vs. inferred) plus 2–3 concrete engineering challenges inherent to their product/scale.
4. **`## Recent Hooks (Last 6–12 Months)`** — 2–3 concrete dated items (product launches, funding rounds, engineering blog posts, acquisitions, major customer wins).
5. **`## Questions to Ask Back`** — research-backed, non-generic questions:
   - **`### For HR / Recruiter`** (2–3 questions)
   - **`### For Hiring Manager / Tech Lead`** (3–4 questions)
6. **`## Watch-outs / Things to Probe`** — 2–3 honest risks, open questions, or signals to listen for.

Followed by `*Last researched: YYYY-MM-DD*` and, when present, the preserved `## My Notes` section.

## Skill Workflow

1. Read `data/tracker.json`, `data/watchlist.json`, and `data/company-research.json` to match the exact `companyName` and collect existing context (`roleTitle`, `jobPostingUrl`, `techStack`, `workMode`, `companySize`, `websiteUrl`, `whyInterested`, notes).
2. Perform live web research on the company (marking unknowns as `Unknown` rather than guessing).
3. Draft the 6-section Markdown brief tailored for a senior engineer.
4. Pipe the brief into `.agents/skills/company-prep/scripts/save-brief.mjs --company "<exactCompanyName>"` to safely merge (preserving `## My Notes`) and upsert into `data/company-research.json`.
5. Report the saved location, link to `/interview-prep/<trackerEntryId>` (if tracked), and summarize the two Ready-to-Say answers in chat.

## App UI Enhancements

- **`components/interview-prep/company-research-card.tsx`**:
  - When `notes` is non-empty, default to **Preview mode**, rendering Markdown via the existing `MarkdownRenderer` inside a `nautical-card` container with **Copy** and **Edit** buttons (plus optional last-updated timestamp).
  - Clicking **Edit** switches to a multi-row `<Textarea>` with **Cancel** and **Save** buttons; saving persists via `PUT /api/company-research/[companyName]` and returns to Preview mode.
  - When `notes` is empty, display an editable textarea with a placeholder noting that notes can be typed manually or generated with the `company-prep` skill.
- **`components/tracker/tracker-card.tsx`**:
  - Make the **Prep** link (`/interview-prep/${entry.id}`) always subtly visible on every tracker card (instead of hidden until hover) so the pre-call brief is always one click away.

## Testing

- `lib/company-research/merge-brief.test.ts`:
  - Preserves plain existing manual notes under `## My Notes`.
  - Preserves existing `## My Notes` across brief regenerations without duplicating headers.
  - Omits `## My Notes` when there were no prior manual notes.
  - Replaces an old generated brief cleanly when no `## My Notes` exists.
  - Handles whitespace and case-insensitive `## My Notes` headings safely.
