# Tech Decisions

Decided 2026-09-03. Applies to all features in FEATURES.md.

## Interface

- Local-only web app (browser UI on localhost, no deployment)
- No auth — single user, no login screen

## Storage

- Flat JSON files (no DB)
- No schema validation library — plain TS types, trust the data

## Stack

- Next.js (TypeScript) — one framework for frontend + API routes
- pnpm — package manager
- Vitest — testing framework

## UI

- Tailwind CSS + shadcn/ui components
