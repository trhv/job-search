# Job Search App — Feature List

Brainstormed 2026-09-03. Guides build order for this repo.

## Build order

1. Application Tracker (core)
2. Interview Prep
3. QA Bank
4. Doc Generation
5. Job Discovery
6. Company Watchlist
7. Cross-cutting (dashboard/digest)

Rationale: Tracker is the foundation — other features attach data to
tracker entries. Interview Prep is independent (no external
dependencies) and has immediate value. Doc Generation needs job
description context, which lives in tracker entries. Job Discovery is
most complex (scraping, external APIs, brittle integrations) and least
urgent since applications are currently submitted manually.
Cross-cutting features pull data from all others, so they come last.

## 1. Application Tracker (core)

- Pipeline stages: Applied → Screen → Interview → Offer → Rejected/Ghosted, timestamped per stage
- Auto-ghost flag: no update after N days
- Contact log: recruiter/HM name, email, LinkedIn, last contact date
- Reminders: follow-up due, thank-you note due
- Comp tracking: offer side-by-side compare
- Tags: remote/hybrid, company size, tech stack, referral source
- Funnel analytics: conversion rate/stage, time-in-stage, response rate by channel
- Email import: auto-create entry from "thank you for applying" emails

## 2. Interview Prep

- Notes per interview round, interviewer name
- Link QA entries to specific rounds
- Post-interview retro
- Company research snapshot (funding, news, culture notes)

## 3. QA Bank

- Behavioral (STAR) + technical questions, tagged by company/role/topic
- Confidence/difficulty rating per question, surface weak ones

## 4. Doc Generation

- Resume variant per job, ATS-style keyword match score
- Cover letter draft from job description + base resume
- Version history per company
- One-click PDF export

## 5. Job Discovery

- Aggregated feed: LinkedIn, Greenhouse, Lever, AngelList, etc.
- Dedupe same posting across boards
- Match score vs your profile/skills
- Alerts on new posting from target company list
- Salary estimate enrichment
- Auto-poll boards on schedule

## 6. Company Watchlist

- Pre-application list, priority tier, notes, why-interested
- Promote → tracker pipeline on apply

## 7. Cross-cutting

- Dashboard: active pipeline count, upcoming deadlines/interviews this week
- Weekly digest summary
- Privacy: local-first / self-hosted
