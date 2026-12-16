import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { StageConversation } from '@/lib/tracker/conversations/types'

vi.mock('@/lib/tracker/conversations/service', () => ({
  createConversation: vi.fn(),
  getConversationCountsByEntry: vi.fn(),
  listConversationsByTrackerEntry: vi.fn(),
}))

import {
  createConversation,
  getConversationCountsByEntry,
  listConversationsByTrackerEntry,
} from '@/lib/tracker/conversations/service'
import { GET, POST } from './route'

function postRequest(body: unknown): Request {
  return new Request('https://example.com/api/tracker/conversations', {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

describe('GET /api/tracker/conversations', () => {
  beforeEach(() => {
    vi.mocked(createConversation).mockReset()
    vi.mocked(getConversationCountsByEntry).mockReset()
    vi.mocked(listConversationsByTrackerEntry).mockReset()
  })

  it('returns counts map when counts=true', async () => {
    vi.mocked(getConversationCountsByEntry).mockResolvedValue({ 'entry-1': 3 })

    const response = await GET(
      new Request('https://example.com/api/tracker/conversations?counts=true'),
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ 'entry-1': 3 })
  })

  it('returns conversations for trackerEntryId', async () => {
    vi.mocked(listConversationsByTrackerEntry).mockResolvedValue([])

    const response = await GET(
      new Request('https://example.com/api/tracker/conversations?trackerEntryId=entry-1'),
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual([])
    expect(listConversationsByTrackerEntry).toHaveBeenCalledWith('entry-1')
  })

  it('returns 400 when trackerEntryId is missing and counts is not true', async () => {
    const response = await GET(new Request('https://example.com/api/tracker/conversations'))
    expect(response.status).toBe(400)
  })
})

describe('POST /api/tracker/conversations', () => {
  beforeEach(() => {
    vi.mocked(createConversation).mockReset()
  })

  it('returns 400 on malformed JSON', async () => {
    const response = await POST(postRequest('{ broken'))
    expect(response.status).toBe(400)
    expect(createConversation).not.toHaveBeenCalled()
  })

  it('returns 400 when required fields are missing or invalid', async () => {
    const cases = [
      { stage: 'Screen', title: 'Call', content: 'Notes' }, // missing trackerEntryId
      { trackerEntryId: 'e1', stage: 'InvalidStage', title: 'Call', content: 'Notes' },
      { trackerEntryId: 'e1', stage: 'Screen', title: '   ', content: 'Notes' },
      { trackerEntryId: 'e1', stage: 'Screen', title: 'Call', content: '   ' },
      { trackerEntryId: 'e1', stage: 'Screen', title: 'Call', content: 'Notes', participants: 123 },
      { trackerEntryId: 'e1', stage: 'Screen', title: 'Call', content: 'Notes', summary: false },
      { trackerEntryId: 'e1', stage: 'Screen', title: 'Call', content: 'Notes', occurredAt: 42 },
    ]

    for (const payload of cases) {
      const response = await POST(postRequest(payload))
      expect(response.status).toBe(400)
    }
    expect(createConversation).not.toHaveBeenCalled()
  })

  it('creates and returns 201 for a valid body', async () => {
    const created: StageConversation = {
      id: 'conv-1',
      trackerEntryId: 'entry-1',
      stage: 'Screen',
      title: 'Recruiter call',
      occurredAt: '2026-09-01',
      participants: 'Maya',
      summary: 'Good fit',
      content: 'Transcript body',
      createdAt: '2026-09-01T10:00:00.000Z',
      updatedAt: '2026-09-01T10:00:00.000Z',
    }
    vi.mocked(createConversation).mockResolvedValue(created)

    const response = await POST(
      postRequest({
        trackerEntryId: ' entry-1 ',
        stage: 'Screen',
        title: ' Recruiter call ',
        occurredAt: ' 2026-09-01 ',
        participants: ' Maya ',
        summary: ' Good fit ',
        content: ' Transcript body ',
      }),
    )

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual(created)
    expect(createConversation).toHaveBeenCalledWith({
      trackerEntryId: 'entry-1',
      stage: 'Screen',
      title: 'Recruiter call',
      occurredAt: '2026-09-01',
      participants: 'Maya',
      summary: 'Good fit',
      content: 'Transcript body',
    })
  })
})
