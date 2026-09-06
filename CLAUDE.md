# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Pre-implementation. No code exists yet — only planning docs. There are
no build/lint/test commands until the first feature is scaffolded.

## Repo purpose

Personal job-search app: application tracker, job discovery, resume/cover-letter
generation, and interview prep, built one feature at a time.

- `FEATURES.md` — full feature list, grouped by sub-project, with the
  agreed build order and rationale
- `TECH_DECISIONS.md` — locked-in stack decisions for the whole app

## Locked-in stack (see TECH_DECISIONS.md for full detail)

- Next.js (TypeScript) — single app, frontend + API routes, local-only, no auth
- Storage: flat JSON files, no schema validation library (plain TS types)
- pnpm, Vitest
- Tailwind CSS + shadcn/ui

## Build order

Follow the order in `FEATURES.md`: Application Tracker → Interview Prep →
Doc Generation → Job Discovery → Cross-cutting. Each sub-project gets its
own design/spec before implementation (see superpowers:brainstorming
workflow already used to produce the two docs above).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
