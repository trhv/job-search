import { describe, expect, it } from 'vitest'
import { resolveStaticApiRequest, type StaticSnapshot } from './static-api'

const sampleSnapshot: StaticSnapshot = {
  generatedAt: '2026-12-23T12:00:00.000Z',
  tracker: [
    {
      id: 't1',
      companyName: 'Acme Corp',
      roleTitle: 'Senior Engineer',
      currentStage: 'Interview',
      techStack: ['TypeScript'],
      stageHistory: [{ stage: 'Interview', enteredAt: '2026-12-22T10:00:00.000Z' }],
      createdAt: '2026-12-20T10:00:00.000Z',
      updatedAt: '2026-12-22T10:00:00.000Z',
    },
  ],
  trackerConversations: [
    {
      id: 'c1',
      trackerEntryId: 't1',
      stage: 'Screen',
      title: 'Recruiter call',
      occurredAt: '2026-12-21',
      content: 'Great chat',
      createdAt: '2026-12-21T10:00:00.000Z',
      updatedAt: '2026-12-21T10:00:00.000Z',
    },
  ],
  interviewPrepRounds: [
    {
      id: 'r1',
      trackerEntryId: 't1',
      roundType: 'Technical',
      date: '2026-12-25T10:00:00.000Z',
      createdAt: '2026-12-22T10:00:00.000Z',
      updatedAt: '2026-12-22T10:00:00.000Z',
    },
  ],
  companyResearch: [
    {
      companyName: 'Acme Corp',
      notes: 'Builds rockets',
      createdAt: '2026-12-20T10:00:00.000Z',
      updatedAt: '2026-12-20T10:00:00.000Z',
    },
  ],
  watchlist: [],
  behavioralQa: [],
  technicalQa: [],
  tips: [],
  links: [],
  markdownSummaries: [
    {
      id: 'workspace:README.md',
      title: 'README.md',
      filename: 'README.md',
      source: 'workspace',
      sizeBytes: 12,
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
    },
  ],
  markdownDocs: {
    'workspace:README.md': {
      id: 'workspace:README.md',
      title: 'README.md',
      filename: 'README.md',
      source: 'workspace',
      content: '# Hello',
      sizeBytes: 7,
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-01T00:00:00.000Z',
    },
  },
  cvFiles: [],
}

describe('resolveStaticApiRequest', () => {
  const now = new Date('2026-12-23T12:00:00.000Z')

  it('ignores non-API paths', () => {
    expect(resolveStaticApiRequest('/dashboard', 'GET', sampleSnapshot, now)).toBeNull()
  })

  it('computes dashboard summary relative to current time', () => {
    const res = resolveStaticApiRequest('/api/dashboard', 'GET', sampleSnapshot, now)
    expect(res?.status).toBe(200)
    expect(res?.body).toMatchObject({
      activeCount: 1,
      stageCounts: { Interview: 1 },
      upcomingInterviews: [{ id: 'r1', companyName: 'Acme Corp' }],
    })
  })

  it('resolves tracker entry, conversations, counts, rounds, and company research', () => {
    expect(resolveStaticApiRequest('/api/tracker/t1', 'GET', sampleSnapshot, now)).toMatchObject({
      status: 200,
      body: { id: 't1' },
    })
    expect(
      resolveStaticApiRequest('/api/tracker/conversations?counts=true', 'GET', sampleSnapshot, now),
    ).toEqual({ status: 200, body: { t1: 1 } })
    expect(
      resolveStaticApiRequest(
        '/api/tracker/conversations?trackerEntryId=t1',
        'GET',
        sampleSnapshot,
        now,
      ),
    ).toMatchObject({ status: 200, body: [{ id: 'c1' }] })
    expect(
      resolveStaticApiRequest(
        '/api/interview-prep/rounds?trackerEntryId=t1',
        'GET',
        sampleSnapshot,
        now,
      ),
    ).toMatchObject({ status: 200, body: [{ id: 'r1' }] })
    expect(
      resolveStaticApiRequest('/api/company-research/Acme%20Corp', 'GET', sampleSnapshot, now),
    ).toMatchObject({ status: 200, body: { notes: 'Builds rockets' } })
  })

  it('resolves markdown docs by encoded workspace id', () => {
    const res = resolveStaticApiRequest(
      '/api/markdown/workspace%3AREADME.md',
      'GET',
      sampleSnapshot,
      now,
    )
    expect(res).toMatchObject({ status: 200, body: { content: '# Hello' } })
  })

  it('blocks mutations cleanly with readOnlyBlocked', () => {
    const res = resolveStaticApiRequest('/api/tracker', 'POST', sampleSnapshot, now)
    expect(res?.status).toBe(405)
    expect(res?.readOnlyBlocked).toBe(true)
  })
})
