---
name: company-prep
description: >-
  Generates a senior-engineer pre-interview / phone-call company brief focused on
  answering "What do you know about us?" for both HR/Recruiter and Hiring Manager /
  Tech Lead rounds, and saves it directly into data/company-research.json so it
  appears on the Application Tracker's Interview Prep page before every round.
  Use whenever the user asks to prep for a company, phone screen, or interview,
  or asks what to know/say about a company they are interviewing with.
---

# Company Prep Brief (Senior Engineer)

Generate a concise, scannable pre-call company brief designed for a **senior software engineer** answering *"What do you know about us?"* across both HR/Recruiter phone screens and Hiring Manager / Tech Lead interviews, and save it into the app's `data/company-research.json`.

## Rules

- **Do NOT read `data/cv/`** and do **not** include a CV-bridge section. Keep the brief focused on the company, product, engineering reality, and role context.
- **Never fabricate facts.** For funding, headcount, founded year, customers, or recent news, verify via web search. If a detail cannot be verified, write `Unknown` or omit it — never guess numbers or dates.
- **Distinguish confirmed vs. inferred tech.** When listing tech stack or engineering challenges, explicitly mark what comes from public sources (JD, engineering blog, GitHub, job listings) vs. reasonable engineering inference from the product.
- **Write for live speech, not reading essays.** Use crisp, speakable bullets (not dense paragraphs) so the user can glance at the brief 5 minutes before a call.
- **Preserve manual notes.** Always save through [save-brief.mjs](./scripts/save-brief.mjs) so existing user notes in `data/company-research.json` are preserved verbatim under `## My Notes`.

## Workflow

### Step 1: Gather Local Context

Read the local app data files (skip `data/cv/`):

1. `data/tracker.json` — find matching entry/entries for the target company (exact or case-insensitive match on `companyName`). Note the exact `companyName` casing, `id`, `roleTitle`, `jobPostingUrl`, `techStack`, `workMode`, `companySize`, `currentStage`, and `notes`.
2. `data/watchlist.json` — check if the company appears there; grab `websiteUrl`, `careersUrl`, `whyInterested`, `tags`, and `notes`.
3. `data/company-research.json` — check if research or manual notes already exist for this company.

If the user provided a job posting URL or extra context in their message, incorporate it. If `jobPostingUrl` exists in `tracker.json` and is accessible, inspect it for role/stack signals.

### Step 2: Live Web Research

Search the web for current, high-signal information on the company:

1. **Core product & business model:** What pain point they solve in plain English, who the user/buyer is, and how they make money.
2. **Company facts:** Founded year, HQ (and Israel / local R&D presence if relevant), approximate team size, funding stage / total raised (or public ticker), notable customers.
3. **Competitive landscape:** Top 2–3 direct competitors and how this company differentiates.
4. **Engineering & tech signals:** Engineering blog posts, GitHub/open-source repos, known tech stack (from job postings / StackShare / talks), and the hard engineering problems inherent to their domain and scale.
5. **Recent hooks (last 6–12 months):** Product launches, funding rounds, acquisitions, major customer wins, or engineering milestones (include month/year dates).
6. **Watch-outs:** Honest signals to listen for (crowded market, recent layoffs/reorgs, rapid growth tech debt, AI hype vs. real moat, enterprise transition friction).

### Step 3: Draft the 6-Section Markdown Brief

Format the brief using this exact section structure (do **not** include a `## My Notes` section — the save script automatically preserves any existing user notes under `## My Notes`):

```markdown
## Snapshot

| Field | Details |
| --- | --- |
| **One-liner** | Plain-English description of what they do and for whom (no marketing buzzwords) |
| **Founded / HQ** | Year · HQ location (plus local R&D office if applicable) |
| **Team Size** | ~N employees (or Unknown) |
| **Stage / Funding** | e.g., Series B ($XM, YYYY) / Public (TICKER) / Bootstrapped |
| **Key Customers** | 2–4 notable customers or target segment |
| **Competitors & Edge** | Competitor A, Competitor B — 1-line differentiator |

## Ready-to-Say Answers

### Recruiter / HR (30 sec)
- **What you do:** Plain-English problem + who uses/pays for it.
- **Why it's compelling now:** Stage, momentum, or recent milestone.
- **Role/product hook:** One concrete detail from the product/role/watchlist that caught your eye.

### Hiring Manager / Tech Lead (60 sec)
- **Business in one line:** Crisp summary without homepage clichés.
- **Engineering lens:** 1–2 concrete technical challenges you see behind the product (scale, reliability, data, latency, integrations, security, etc.).
- **Stage & tradeoffs:** Acknowledge where they are in their lifecycle (e.g., scaling upmarket, expanding to multi-product platform).
- **Curiosity transition:** Natural lead-in question tied to a real recent launch or engineering tradeoff.

## What's Actually Hard Technically

- **Known stack (confirmed):** Languages, frameworks, infra, data stores found in JD / eng blog / job listings (or `Not publicly disclosed`).
- **Core engineering challenges:**
  - **Challenge 1:** Concrete technical constraint inherent to their product/scale *(confirmed or inferred)*.
  - **Challenge 2:** Second high-signal engineering problem.
  - **Challenge 3:** Third challenge (optional — keep tight).

## Recent Hooks (Last 6–12 Months)

- **YYYY-MM — Title:** 1-line summary of the launch, funding, eng blog post, or milestone and why it matters.
- **YYYY-MM — Title:** ...

## Questions to Ask Back

### For HR / Recruiter
- 2–3 sharp, non-generic questions (team structure, why the role is open, interview loop, hybrid/R&D setup).

### For Hiring Manager / Tech Lead
- 3–4 research-backed questions tied directly to their product, recent launch, or technical challenges above.

## Watch-outs / Things to Probe

- 2–3 honest risks, ambiguities, or tradeoffs to listen for during interviews (framed constructively).

*Last researched: YYYY-MM-DD*
```

### Step 4: Save to `data/company-research.json`

Pipe the drafted Markdown brief into the helper script from the repository root:

```bash
node .agents/skills/company-prep/scripts/save-brief.mjs --company "<Company Name>" <<'EOF'
<generated markdown brief>
EOF
```

The script automatically:
- Resolves exact `companyName` casing against `data/tracker.json` (falling back to `data/watchlist.json`, then the provided argument).
- Merges the brief with any existing record in `data/company-research.json`, preserving `createdAt` and keeping any existing manual notes intact under `## My Notes`.
- Prints a JSON confirmation including matched tracker entries and their `/interview-prep/<id>` paths.

### Step 5: Confirm to the User

1. Confirm that the brief was saved to `data/company-research.json` under the resolved `companyName` (and note if existing manual notes were preserved under `## My Notes`).
2. If matched in `data/tracker.json`, share the direct in-app link: `http://localhost:3000/interview-prep/<trackerEntryId>` (if not yet in the tracker, mention that once they add an application with that exact `companyName`, the brief will appear automatically).
3. Include the two **Ready-to-Say Answers** (`Recruiter / HR` and `Hiring Manager / Tech Lead`) inline in your reply for quick review.
