import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LinkEntry } from '@/lib/links/types'

vi.mock('@/lib/links/service', () => ({
  createEntry: vi.fn(),
  listEntries: vi.fn(),
}))
import { createEntry, listEntries } from '@/lib/links/service'
import { GET, POST } from './route'

function jsonRequest(body: unknown): Request {
  return new Request('https://example.com/api/links', {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

function malformedRequest(): Request {
  return new Request('https://example.com/api/links', {
    method: 'POST',
    body: '{ this is not json',
  })
}

describe('POST /api/links', () => {
  beforeEach(() => {
    vi.mocked(createEntry).mockReset()
    vi.mocked(listEntries).mockReset()
  })

  it('returns 400 when url is missing', async () => {
    const response = await POST(jsonRequest({}))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'A valid http(s) url is required' })
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when url is an empty string', async () => {
    const response = await POST(jsonRequest({ url: '' }))

    expect(response.status).toBe(400)
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when url is not a string', async () => {
    const response = await POST(jsonRequest({ url: 12345 }))

    expect(response.status).toBe(400)
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when url does not start with http(s)', async () => {
    const response = await POST(jsonRequest({ url: 'data:text/html,<script>alert(1)</script>' }))

    expect(response.status).toBe(400)
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('returns 400 (not 500) on a malformed JSON body', async () => {
    const response = await POST(malformedRequest())

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'A valid http(s) url is required' })
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('creates and returns 201 for a valid url', async () => {
    const entry: LinkEntry = {
      id: 'abc',
      url: 'https://example.com',
      title: 'Example',
      fetchFailed: false,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    vi.mocked(createEntry).mockResolvedValue(entry)

    const response = await POST(jsonRequest({ url: 'https://example.com' }))

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual(entry)
    expect(createEntry).toHaveBeenCalledWith({ url: 'https://example.com' })
  })

  it('creates and returns 201 when valid tags are provided', async () => {
    const entry: LinkEntry = {
      id: 'abc',
      url: 'https://example.com',
      title: 'Example',
      tags: ['react', 'docs'],
      fetchFailed: false,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    vi.mocked(createEntry).mockResolvedValue(entry)

    const response = await POST(
      jsonRequest({ url: 'https://example.com', tags: ['React', 'docs'] }),
    )

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual(entry)
    expect(createEntry).toHaveBeenCalledWith({
      url: 'https://example.com',
      tags: ['React', 'docs'],
    })
  })

  it.each([
    ['a string', 'react'],
    ['a number', 123],
    ['null', null],
    ['an object', { react: true }],
    ['an array with non-strings', ['react', 42]],
  ])('returns 400 when tags is %s', async (_label, tags) => {
    const response = await POST(jsonRequest({ url: 'https://example.com', tags }))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Tags must be an array of strings' })
    expect(createEntry).not.toHaveBeenCalled()
  })
})

describe('GET /api/links', () => {
  beforeEach(() => {
    vi.mocked(createEntry).mockReset()
    vi.mocked(listEntries).mockReset()
  })

  it('returns the list of entries', async () => {
    vi.mocked(listEntries).mockResolvedValue([])

    const response = await GET()

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual([])
  })
})
