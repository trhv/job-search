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

  it('updates and returns the entry for a tags-only update', async () => {
    const entry: LinkEntry = {
      id: 'abc',
      url: 'https://example.com',
      title: 'Existing Title',
      tags: ['react', 'docs'],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    }
    vi.mocked(updateEntry).mockResolvedValue(entry)

    const response = await PATCH(jsonRequest({ tags: ['React', 'docs'] }), params('abc'))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(entry)
    expect(updateEntry).toHaveBeenCalledWith('abc', { tags: ['React', 'docs'] })
  })

  it('accepts an empty tags array to clear tags', async () => {
    const entry: LinkEntry = {
      id: 'abc',
      url: 'https://example.com',
      title: 'Existing Title',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    }
    vi.mocked(updateEntry).mockResolvedValue(entry)

    const response = await PATCH(jsonRequest({ tags: [] }), params('abc'))

    expect(response.status).toBe(200)
    expect(updateEntry).toHaveBeenCalledWith('abc', { tags: [] })
  })

  it('updates both title and tags together', async () => {
    const entry: LinkEntry = {
      id: 'abc',
      url: 'https://example.com',
      title: 'New Title',
      titleIsCustom: true,
      tags: ['prep'],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    }
    vi.mocked(updateEntry).mockResolvedValue(entry)

    const response = await PATCH(
      jsonRequest({ title: 'New Title', tags: ['prep'] }),
      params('abc'),
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(entry)
    expect(updateEntry).toHaveBeenCalledWith('abc', { title: 'New Title', tags: ['prep'] })
  })

  it.each([
    ['a string', 'react'],
    ['a number', 123],
    ['null', null],
    ['an object', { react: true }],
    ['an array with non-strings', ['react', 42]],
  ])('returns 400 when tags is %s', async (_label, tags) => {
    const response = await PATCH(jsonRequest({ tags }), params('abc'))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Tags must be an array of strings' })
    expect(updateEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when title is blank even if tags is valid', async () => {
    const response = await PATCH(jsonRequest({ title: '  ', tags: ['ok'] }), params('abc'))

    expect(response.status).toBe(400)
    expect(updateEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when tags is invalid even if title is valid', async () => {
    const response = await PATCH(jsonRequest({ title: 'Valid', tags: 'bad' }), params('abc'))

    expect(response.status).toBe(400)
    expect(updateEntry).not.toHaveBeenCalled()
  })
})
