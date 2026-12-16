import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { BehavioralEntry } from '@/lib/behavioral-qa/types'

vi.mock('@/lib/behavioral-qa/service', () => ({
  getEntry: vi.fn(),
  updateEntry: vi.fn(),
  deleteEntry: vi.fn(),
}))

import { deleteEntry, getEntry, updateEntry } from '@/lib/behavioral-qa/service'
import { DELETE, GET, PUT } from './route'

function params(id: string) {
  return { params: Promise.resolve({ id }) }
}

const sampleEntry: BehavioralEntry = {
  id: 'entry-1',
  question: 'Tell me about a challenge.',
  answer: 'Situation, Task, Action, Result.',
  tags: ['star'],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
}

describe('GET /api/behavioral-qa/[id]', () => {
  beforeEach(() => {
    vi.mocked(getEntry).mockReset()
  })

  it('returns 200 with the entry when found', async () => {
    vi.mocked(getEntry).mockResolvedValue(sampleEntry)

    const response = await GET(
      new Request('https://example.com/api/behavioral-qa/entry-1'),
      params('entry-1'),
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(sampleEntry)
    expect(getEntry).toHaveBeenCalledWith('entry-1')
  })

  it('returns 404 when not found', async () => {
    vi.mocked(getEntry).mockResolvedValue(null)

    const response = await GET(
      new Request('https://example.com/api/behavioral-qa/missing'),
      params('missing'),
    )

    expect(response.status).toBe(404)
  })
})

describe('PUT /api/behavioral-qa/[id]', () => {
  beforeEach(() => {
    vi.mocked(updateEntry).mockReset()
  })

  it('returns 200 with updated entry', async () => {
    vi.mocked(updateEntry).mockResolvedValue(sampleEntry)

    const response = await PUT(
      new Request('https://example.com/api/behavioral-qa/entry-1', {
        method: 'PUT',
        body: JSON.stringify({ answer: 'Updated' }),
      }),
      params('entry-1'),
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(sampleEntry)
    expect(updateEntry).toHaveBeenCalledWith('entry-1', { answer: 'Updated' })
  })

  it('returns 404 when entry does not exist', async () => {
    vi.mocked(updateEntry).mockResolvedValue(null)

    const response = await PUT(
      new Request('https://example.com/api/behavioral-qa/missing', {
        method: 'PUT',
        body: JSON.stringify({ answer: 'Updated' }),
      }),
      params('missing'),
    )

    expect(response.status).toBe(404)
  })
})

describe('DELETE /api/behavioral-qa/[id]', () => {
  beforeEach(() => {
    vi.mocked(deleteEntry).mockReset()
  })

  it('returns 204 when deleted', async () => {
    vi.mocked(deleteEntry).mockResolvedValue(true)

    const response = await DELETE(
      new Request('https://example.com/api/behavioral-qa/entry-1', { method: 'DELETE' }),
      params('entry-1'),
    )

    expect(response.status).toBe(204)
  })

  it('returns 404 when not found', async () => {
    vi.mocked(deleteEntry).mockResolvedValue(false)

    const response = await DELETE(
      new Request('https://example.com/api/behavioral-qa/missing', { method: 'DELETE' }),
      params('missing'),
    )

    expect(response.status).toBe(404)
  })
})
