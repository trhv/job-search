import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { TrackerEntry } from '@/lib/tracker/types'

vi.mock('@/lib/tracker/service', () => ({
  getEntry: vi.fn(),
  updateEntry: vi.fn(),
  deleteEntry: vi.fn(),
}))

vi.mock('@/lib/tracker/conversations/service', () => ({
  deleteConversationsByTrackerEntry: vi.fn(),
}))

import { deleteConversationsByTrackerEntry } from '@/lib/tracker/conversations/service'
import { deleteEntry, getEntry, updateEntry } from '@/lib/tracker/service'
import { DELETE, GET, PUT } from './route'

const sampleEntry: TrackerEntry = {
  id: 'entry-1',
  companyName: 'Vercel',
  roleTitle: 'Full Stack Engineer',
  currentStage: 'Interview',
  stageHistory: [{ stage: 'Applied', enteredAt: '2026-08-28T10:00:00.000Z' }],
  techStack: ['typescript'],
  createdAt: '2026-08-28T10:00:00.000Z',
  updatedAt: '2026-08-28T10:00:00.000Z',
}

function makeParams(id: string) {
  return { params: Promise.resolve({ id }) }
}

describe('/api/tracker/[id]', () => {
  beforeEach(() => {
    vi.mocked(getEntry).mockReset()
    vi.mocked(updateEntry).mockReset()
    vi.mocked(deleteEntry).mockReset()
    vi.mocked(deleteConversationsByTrackerEntry).mockReset()
  })

  it('GET returns 200 with entry when found', async () => {
    vi.mocked(getEntry).mockResolvedValue(sampleEntry)

    const response = await GET(new Request('https://example.com/api/tracker/entry-1'), makeParams('entry-1'))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(sampleEntry)
    expect(getEntry).toHaveBeenCalledWith('entry-1')
  })

  it('GET returns 404 when not found', async () => {
    vi.mocked(getEntry).mockResolvedValue(null)

    const response = await GET(new Request('https://example.com/api/tracker/missing'), makeParams('missing'))

    expect(response.status).toBe(404)
  })

  it('PUT returns 200 when updated and 404 when missing', async () => {
    vi.mocked(updateEntry).mockResolvedValue(sampleEntry)

    const ok = await PUT(
      new Request('https://example.com/api/tracker/entry-1', {
        method: 'PUT',
        body: JSON.stringify({ currentStage: 'Interview' }),
      }),
      makeParams('entry-1'),
    )
    expect(ok.status).toBe(200)

    vi.mocked(updateEntry).mockResolvedValue(null)
    const missing = await PUT(
      new Request('https://example.com/api/tracker/missing', {
        method: 'PUT',
        body: JSON.stringify({ currentStage: 'Interview' }),
      }),
      makeParams('missing'),
    )
    expect(missing.status).toBe(404)
  })

  it('DELETE cascade-deletes conversations when entry is deleted', async () => {
    vi.mocked(deleteEntry).mockResolvedValue(true)
    vi.mocked(deleteConversationsByTrackerEntry).mockResolvedValue(2)

    const response = await DELETE(
      new Request('https://example.com/api/tracker/entry-1', { method: 'DELETE' }),
      makeParams('entry-1'),
    )

    expect(response.status).toBe(204)
    expect(deleteConversationsByTrackerEntry).toHaveBeenCalledWith('entry-1')
  })

  it('DELETE skips conversation cleanup when entry is not found', async () => {
    vi.mocked(deleteEntry).mockResolvedValue(false)

    const response = await DELETE(
      new Request('https://example.com/api/tracker/missing', { method: 'DELETE' }),
      makeParams('missing'),
    )

    expect(response.status).toBe(404)
    expect(deleteConversationsByTrackerEntry).not.toHaveBeenCalled()
  })
})
