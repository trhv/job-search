import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LinkEntry } from '@/lib/links/types'

vi.mock('@/lib/links/service', () => ({
  deleteEntry: vi.fn(),
  updateEntry: vi.fn(),
}))
import { updateEntry } from '@/lib/links/service'
import { PATCH } from './route'

function jsonRequest(body: unknown): Request {
  return new Request('https://example.com/api/links/abc', {
    method: 'PATCH',
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

function params(id: string) {
  return { params: Promise.resolve({ id }) }
}

describe('PATCH /api/links/[id]', () => {
  beforeEach(() => {
    vi.mocked(updateEntry).mockReset()
  })

  it('returns 400 when title is missing', async () => {
    const response = await PATCH(jsonRequest({}), params('abc'))

    expect(response.status).toBe(400)
    expect(updateEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when title is blank', async () => {
    const response = await PATCH(jsonRequest({ title: '   ' }), params('abc'))

    expect(response.status).toBe(400)
    expect(updateEntry).not.toHaveBeenCalled()
  })

  it('returns 400 on malformed JSON body', async () => {
    const response = await PATCH(
      new Request('https://example.com/api/links/abc', { method: 'PATCH', body: '{ bad json' }),
      params('abc'),
    )

    expect(response.status).toBe(400)
    expect(updateEntry).not.toHaveBeenCalled()
  })

  it('returns 404 when the entry does not exist', async () => {
    vi.mocked(updateEntry).mockResolvedValue(null)

    const response = await PATCH(jsonRequest({ title: 'New Title' }), params('missing-id'))

    expect(response.status).toBe(404)
  })

  it('updates and returns the entry for a valid title', async () => {
    const entry: LinkEntry = {
      id: 'abc',
      url: 'https://example.com',
      title: 'New Title',
      titleIsCustom: true,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    }
    vi.mocked(updateEntry).mockResolvedValue(entry)

    const response = await PATCH(jsonRequest({ title: 'New Title' }), params('abc'))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(entry)
    expect(updateEntry).toHaveBeenCalledWith('abc', { title: 'New Title' })
  })
})
