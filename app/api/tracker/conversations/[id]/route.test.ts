import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { StageConversation } from '@/lib/tracker/conversations/types'

vi.mock('@/lib/tracker/conversations/service', () => ({
  updateConversation: vi.fn(),
  deleteConversation: vi.fn(),
}))

import { deleteConversation, updateConversation } from '@/lib/tracker/conversations/service'
import { DELETE, PUT } from './route'

function makeParams(id: string) {
  return { params: Promise.resolve({ id }) }
}

function putRequest(body: unknown): Request {
  return new Request('https://example.com/api/tracker/conversations/conv-1', {
    method: 'PUT',
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

describe('/api/tracker/conversations/[id]', () => {
  beforeEach(() => {
    vi.mocked(updateConversation).mockReset()
    vi.mocked(deleteConversation).mockReset()
  })

  it('PUT returns 400 on malformed JSON or invalid patch fields', async () => {
    const cases: unknown[] = [
      '{ not json',
      { stage: 'Bogus' },
      { title: '   ' },
      { content: '' },
      { occurredAt: '  ' },
      { participants: 99 },
      { summary: {} },
    ]

    for (const payload of cases) {
      const response = await PUT(putRequest(payload), makeParams('conv-1'))
      expect(response.status).toBe(400)
    }
    expect(updateConversation).not.toHaveBeenCalled()
  })

  it('PUT returns 404 when conversation does not exist', async () => {
    vi.mocked(updateConversation).mockResolvedValue(null)

    const response = await PUT(putRequest({ title: 'New title' }), makeParams('missing'))
    expect(response.status).toBe(404)
  })

  it('PUT returns 200 with updated conversation', async () => {
    const updated: StageConversation = {
      id: 'conv-1',
      trackerEntryId: 'entry-1',
      stage: 'Interview',
      title: 'Updated title',
      occurredAt: '2026-09-05',
      content: 'Updated transcript',
      createdAt: '2026-09-01T10:00:00.000Z',
      updatedAt: '2026-09-05T10:00:00.000Z',
    }
    vi.mocked(updateConversation).mockResolvedValue(updated)

    const response = await PUT(
      putRequest({ stage: 'Interview', title: '  Updated title  ', participants: '' }),
      makeParams('conv-1'),
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(updated)
    expect(updateConversation).toHaveBeenCalledWith('conv-1', {
      stage: 'Interview',
      title: 'Updated title',
      participants: '',
    })
  })

  it('DELETE returns 204 when deleted and 404 when missing', async () => {
    vi.mocked(deleteConversation).mockResolvedValue(true)
    const ok = await DELETE(
      new Request('https://example.com/api/tracker/conversations/conv-1', { method: 'DELETE' }),
      makeParams('conv-1'),
    )
    expect(ok.status).toBe(204)

    vi.mocked(deleteConversation).mockResolvedValue(false)
    const missing = await DELETE(
      new Request('https://example.com/api/tracker/conversations/missing', { method: 'DELETE' }),
      makeParams('missing'),
    )
    expect(missing.status).toBe(404)
  })
})
