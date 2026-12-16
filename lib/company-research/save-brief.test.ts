import { mkdtemp, readFile, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mergeCompanyBrief, saveCompanyBrief } from '../../.agents/skills/company-prep/scripts/save-brief.mjs'

const SAMPLE_BRIEF_V1 = `## Snapshot

| Field | Details |
| --- | --- |
| **One-liner** | Maritime AI platform |

## Ready-to-Say Answers

### Recruiter / HR (30 sec)
- Plain-English summary v1

*Last researched: 2026-12-10*`

const SAMPLE_BRIEF_V2 = `## Snapshot

| Field | Details |
| --- | --- |
| **One-liner** | Updated maritime AI platform |

## Ready-to-Say Answers

### Recruiter / HR (30 sec)
- Plain-English summary v2

*Last researched: 2026-12-15*`

describe('mergeCompanyBrief', () => {
  it('returns the generated brief directly when there are no existing notes', () => {
    expect(mergeCompanyBrief('', SAMPLE_BRIEF_V1)).toBe(SAMPLE_BRIEF_V1)
    expect(mergeCompanyBrief(undefined, SAMPLE_BRIEF_V1)).toBe(SAMPLE_BRIEF_V1)
  })

  it('preserves existing manual free-text notes under ## My Notes', () => {
    const merged = mergeCompanyBrief('Referred by Dana. Strong Go backend team.', SAMPLE_BRIEF_V1)
    expect(merged).toBe(
      `${SAMPLE_BRIEF_V1}\n\n## My Notes\n\nReferred by Dana. Strong Go backend team.`,
    )
  })

  it('replaces a previous generated brief while keeping ## My Notes intact', () => {
    const existing = `${SAMPLE_BRIEF_V1}\n\n## My Notes\n\nAsk about Tel Aviv office hybrid policy.`
    const merged = mergeCompanyBrief(existing, SAMPLE_BRIEF_V2)

    expect(merged).toBe(
      `${SAMPLE_BRIEF_V2}\n\n## My Notes\n\nAsk about Tel Aviv office hybrid policy.`,
    )
    expect(merged).not.toContain('Plain-English summary v1')
  })

  it('replaces a previous generated brief cleanly when no ## My Notes section exists', () => {
    const merged = mergeCompanyBrief(SAMPLE_BRIEF_V1, SAMPLE_BRIEF_V2)
    expect(merged).toBe(SAMPLE_BRIEF_V2)
    expect(merged).not.toContain('## My Notes')
  })

  it('omits ## My Notes if the heading exists with only whitespace underneath', () => {
    const existing = `${SAMPLE_BRIEF_V1}\n\n## My Notes\n   \n`
    const merged = mergeCompanyBrief(existing, SAMPLE_BRIEF_V2)
    expect(merged).toBe(SAMPLE_BRIEF_V2)
  })
})

describe('saveCompanyBrief', () => {
  let dataDir: string

  beforeEach(async () => {
    dataDir = await mkdtemp(path.join(tmpdir(), 'company-prep-skill-'))
  })

  afterEach(async () => {
    await rm(dataDir, { recursive: true, force: true })
  })

  it('resolves exact companyName casing from tracker.json and returns interview-prep path', async () => {
    await writeFile(
      path.join(dataDir, 'tracker.json'),
      JSON.stringify([
        {
          id: 'entry-123',
          companyName: 'Orca AI',
          roleTitle: 'Senior Backend Engineer',
        },
      ]),
    )

    const result = await saveCompanyBrief({
      companyName: 'orca ai',
      brief: SAMPLE_BRIEF_V1,
      dataDir,
    })

    expect(result.companyName).toBe('Orca AI')
    expect(result.created).toBe(true)
    expect(result.preservedMyNotes).toBe(false)
    expect(result.matchedTrackerEntries).toEqual([
      {
        id: 'entry-123',
        roleTitle: 'Senior Backend Engineer',
        path: '/interview-prep/entry-123',
      },
    ])

    const saved = JSON.parse(await readFile(path.join(dataDir, 'company-research.json'), 'utf-8'))
    expect(saved).toHaveLength(1)
    expect(saved[0].companyName).toBe('Orca AI')
    expect(saved[0].notes).toBe(SAMPLE_BRIEF_V1)
  })

  it('preserves createdAt and existing manual notes on upsert', async () => {
    await writeFile(
      path.join(dataDir, 'company-research.json'),
      JSON.stringify([
        {
          companyName: 'Acme',
          notes: 'Met CTO at conference.',
          createdAt: '2026-09-01T10:00:00.000Z',
          updatedAt: '2026-09-01T10:00:00.000Z',
        },
      ]),
    )

    const result = await saveCompanyBrief({
      companyName: 'Acme',
      brief: SAMPLE_BRIEF_V1,
      dataDir,
    })

    expect(result.created).toBe(false)
    expect(result.preservedMyNotes).toBe(true)

    const saved = JSON.parse(await readFile(path.join(dataDir, 'company-research.json'), 'utf-8'))
    expect(saved[0].createdAt).toBe('2026-09-01T10:00:00.000Z')
    expect(saved[0].updatedAt).toBe(result.updatedAt)
    expect(saved[0].notes).toContain('## My Notes\n\nMet CTO at conference.')
  })

  it('falls back to watchlist.json casing when not in tracker.json', async () => {
    await writeFile(
      path.join(dataDir, 'watchlist.json'),
      JSON.stringify([{ id: 'w-1', companyName: 'Wiz' }]),
    )

    const result = await saveCompanyBrief({
      companyName: 'wiz',
      brief: SAMPLE_BRIEF_V1,
      dataDir,
    })

    expect(result.companyName).toBe('Wiz')
    expect(result.matchedTrackerEntries).toEqual([])
  })
})
