import { describe, expect, it } from 'vitest'
import { countConversationsByStage, filterConversations } from './filter'
import type { StageConversation } from './types'

const sample: StageConversation[] = [
  {
    id: '1',
    trackerEntryId: 'entry-1',
    stage: 'Screen',
    title: 'Recruiter Phone Screen',
    occurredAt: '2026-09-01',
    participants: 'Maya Levy',
    summary: 'Discussed hybrid schedule and compensation band',
    content: 'Maya walked through the team roadmap and backend Python stack.',
    createdAt: '2026-09-01T10:00:00.000Z',
    updatedAt: '2026-09-01T10:00:00.000Z',
  },
  {
    id: '2',
    trackerEntryId: 'entry-1',
    stage: 'Interview',
    title: 'Architecture Deep Dive',
    occurredAt: '2026-09-08',
    participants: 'Alex Chen',
    summary: 'Event-driven pipelines and Kafka partitioning',
    content: 'Alex asked about idempotent consumers and distributed locks.',
    createdAt: '2026-09-08T14:00:00.000Z',
    updatedAt: '2026-09-08T14:00:00.000Z',
  },
  {
    id: '3',
    trackerEntryId: 'entry-1',
    stage: 'Offer',
    title: 'Comp Negotiation Call',
    occurredAt: '2026-09-15',
    participants: 'Maya Levy',
    content: 'Initial offer presented; requested equity refresh clarity.',
    createdAt: '2026-09-15T16:00:00.000Z',
    updatedAt: '2026-09-15T16:00:00.000Z',
  },
]

describe('tracker conversations filter', () => {
  it('returns all conversations sorted ascending by default', () => {
    const result = filterConversations([sample[2], sample[0], sample[1]])
    expect(result.map((c) => c.id)).toEqual(['1', '2', '3'])
  })

  it('supports descending sort order', () => {
    const result = filterConversations(sample, { order: 'desc' })
    expect(result.map((c) => c.id)).toEqual(['3', '2', '1'])
  })

  it('filters by stage', () => {
    const result = filterConversations(sample, { stage: 'Interview' })
    expect(result.map((c) => c.id)).toEqual(['2'])
  })

  it('matches search query across title, participants, summary, and content case-insensitively', () => {
    expect(filterConversations(sample, { query: 'MAYA' }).map((c) => c.id)).toEqual(['1', '3'])
    expect(filterConversations(sample, { query: 'kafka' }).map((c) => c.id)).toEqual(['2'])
    expect(filterConversations(sample, { query: 'idempotent' }).map((c) => c.id)).toEqual(['2'])
    expect(filterConversations(sample, { query: 'negotiation' }).map((c) => c.id)).toEqual(['3'])
  })

  it('combines stage and query filters', () => {
    const result = filterConversations(sample, { stage: 'Offer', query: 'maya' })
    expect(result.map((c) => c.id)).toEqual(['3'])
  })

  it('counts conversations per stage across all STAGES', () => {
    expect(countConversationsByStage(sample)).toEqual({
      Applied: 0,
      Screen: 1,
      Interview: 1,
      Offer: 1,
      Rejected: 0,
      Ghosted: 0,
    })
  })
})
