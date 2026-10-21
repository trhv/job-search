import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/watchlist/service', () => ({
  reorderEntries: vi.fn(),
}))
import { reorderEntries } from '@/lib/watchlist/service'
import type { WatchlistEntry } from '@/lib/watchlist/types'
import { PUT } from './route'

function putRequest(body: unknown): Request {
  return new Request('http://localhost/api/watchlist/order', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('PUT /api/watchlist/order', () => {
  beforeEach(() => {
    vi.mocked(reorderEntries).mockReset()
  })

  it('reorders and returns the entries', async () => {
    const entries = [{ id: 'b' }, { id: 'a' }] as WatchlistEntry[]
    vi.mocked(reorderEntries).mockResolvedValue(entries)

    const response = await PUT(putRequest({ ids: ['b', 'a'] }))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(entries)
    expect(reorderEntries).toHaveBeenCalledWith(['b', 'a'])
  })

  it.each([
    ['ids is missing', {}],
    ['ids is not an array', { ids: 'a' }],
    ['ids contains a non-string', { ids: ['a', 1] }],
  ])('returns 400 when %s', async (_label, body) => {
    const response = await PUT(putRequest(body))

    expect(response.status).toBe(400)
    expect(reorderEntries).not.toHaveBeenCalled()
  })

  it('returns 400 when the ids do not match the stored entries', async () => {
    vi.mocked(reorderEntries).mockResolvedValue(null)

    const response = await PUT(putRequest({ ids: ['a'] }))

    expect(response.status).toBe(400)
  })
})
