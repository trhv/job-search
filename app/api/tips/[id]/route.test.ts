import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { TipEntry } from '@/lib/tips/types'

vi.mock('@/lib/tips/service', () => ({
  deleteEntry: vi.fn(),
  getEntry: vi.fn(),
  updateEntry: vi.fn(),
}))
import { deleteEntry, getEntry, updateEntry } from '@/lib/tips/service'
import { DELETE, GET, PATCH } from './route'

function jsonRequest(body: unknown): Request {
  return new Request('https://example.com/api/tips/abc', {
    method: 'PATCH',
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

function params(id: string) {
  return { params: Promise.resolve({ id }) }
}

describe('GET /api/tips/[id]', () => {
  beforeEach(() => {
    vi.mocked(getEntry).mockReset()
  })

  it('returns the entry when found', async () => {
    const entry: TipEntry = {
      id: 'abc',
      title: 'A title',
      content: 'Some content',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    vi.mocked(getEntry).mockResolvedValue(entry)

    const response = await GET(new Request('https://example.com/api/tips/abc'), params('abc'))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(entry)
  })

  it('returns 404 when not found', async () => {
    vi.mocked(getEntry).mockResolvedValue(null)

    const response = await GET(
      new Request('https://example.com/api/tips/missing'),
      params('missing'),
    )

    expect(response.status).toBe(404)
  })
})

describe('PATCH /api/tips/[id]', () => {
  beforeEach(() => {
    vi.mocked(updateEntry).mockReset()
  })

  it('returns 400 when title is provided but blank', async () => {
    const response = await PATCH(jsonRequest({ title: '   ' }), params('abc'))

    expect(response.status).toBe(400)
    expect(updateEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when content is provided but blank', async () => {
    const response = await PATCH(jsonRequest({ content: '   ' }), params('abc'))

    expect(response.status).toBe(400)
    expect(updateEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when category is provided but not a string', async () => {
    const response = await PATCH(jsonRequest({ category: 42 }), params('abc'))

    expect(response.status).toBe(400)
    expect(updateEntry).not.toHaveBeenCalled()
  })

  it('returns 400 on malformed JSON body', async () => {
    const response = await PATCH(
      new Request('https://example.com/api/tips/abc', { method: 'PATCH', body: '{ bad json' }),
      params('abc'),
    )

    expect(response.status).toBe(400)
    expect(updateEntry).not.toHaveBeenCalled()
  })

  it('returns 404 when the entry does not exist', async () => {
    vi.mocked(updateEntry).mockResolvedValue(null)

    const response = await PATCH(jsonRequest({ title: 'New title' }), params('missing-id'))

    expect(response.status).toBe(404)
  })

  it('updates and returns the entry for a valid partial body', async () => {
    const entry: TipEntry = {
      id: 'abc',
      title: 'New title',
      content: 'Some content',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    }
    vi.mocked(updateEntry).mockResolvedValue(entry)

    const response = await PATCH(jsonRequest({ title: 'New title' }), params('abc'))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(entry)
    expect(updateEntry).toHaveBeenCalledWith('abc', { title: 'New title' })
  })

  it('clears the category when given an empty string', async () => {
    const entry: TipEntry = {
      id: 'abc',
      title: 'A title',
      content: 'Some content',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    }
    vi.mocked(updateEntry).mockResolvedValue(entry)

    const response = await PATCH(jsonRequest({ category: '' }), params('abc'))

    expect(response.status).toBe(200)
    expect(updateEntry).toHaveBeenCalledWith('abc', { category: undefined })
  })
})

describe('DELETE /api/tips/[id]', () => {
  beforeEach(() => {
    vi.mocked(deleteEntry).mockReset()
  })

  it('returns 204 when deleted', async () => {
    vi.mocked(deleteEntry).mockResolvedValue(true)

    const response = await DELETE(new Request('https://example.com/api/tips/abc'), params('abc'))

    expect(response.status).toBe(204)
  })

  it('returns 404 when not found', async () => {
    vi.mocked(deleteEntry).mockResolvedValue(false)

    const response = await DELETE(
      new Request('https://example.com/api/tips/missing'),
      params('missing'),
    )

    expect(response.status).toBe(404)
  })
})
