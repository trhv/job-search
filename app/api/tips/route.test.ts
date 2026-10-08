import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { TipEntry } from '@/lib/tips/types'

vi.mock('@/lib/tips/service', () => ({
  createEntry: vi.fn(),
  listEntries: vi.fn(),
}))
import { createEntry, listEntries } from '@/lib/tips/service'
import { GET, POST } from './route'

function jsonRequest(body: unknown): Request {
  return new Request('https://example.com/api/tips', {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

function malformedRequest(): Request {
  return new Request('https://example.com/api/tips', {
    method: 'POST',
    body: '{ this is not json',
  })
}

describe('POST /api/tips', () => {
  beforeEach(() => {
    vi.mocked(createEntry).mockReset()
    vi.mocked(listEntries).mockReset()
  })

  it('returns 400 when title is missing', async () => {
    const response = await POST(jsonRequest({ content: 'Some content' }))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'A title and content are required' })
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when title is blank', async () => {
    const response = await POST(jsonRequest({ title: '   ', content: 'Some content' }))

    expect(response.status).toBe(400)
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when content is missing', async () => {
    const response = await POST(jsonRequest({ title: 'A title' }))

    expect(response.status).toBe(400)
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when content is blank', async () => {
    const response = await POST(jsonRequest({ title: 'A title', content: '   ' }))

    expect(response.status).toBe(400)
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('returns 400 when category is present but not a string', async () => {
    const response = await POST(
      jsonRequest({ title: 'A title', content: 'Some content', category: 42 }),
    )

    expect(response.status).toBe(400)
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('returns 400 (not 500) on a malformed JSON body', async () => {
    const response = await POST(malformedRequest())

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'A title and content are required' })
    expect(createEntry).not.toHaveBeenCalled()
  })

  it('creates and returns 201 for a valid body, trimming fields', async () => {
    const entry: TipEntry = {
      id: 'abc',
      title: 'A title',
      content: 'Some content',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    vi.mocked(createEntry).mockResolvedValue(entry)

    const response = await POST(jsonRequest({ title: '  A title  ', content: '  Some content  ' }))

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual(entry)
    expect(createEntry).toHaveBeenCalledWith({
      title: 'A title',
      content: 'Some content',
      category: undefined,
    })
  })

  it('creates with a trimmed category when provided', async () => {
    const entry: TipEntry = {
      id: 'abc',
      title: 'A title',
      content: 'Some content',
      category: 'follow-up',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    vi.mocked(createEntry).mockResolvedValue(entry)

    const response = await POST(
      jsonRequest({ title: 'A title', content: 'Some content', category: '  follow-up  ' }),
    )

    expect(response.status).toBe(201)
    expect(createEntry).toHaveBeenCalledWith({
      title: 'A title',
      content: 'Some content',
      category: 'follow-up',
    })
  })
})

describe('GET /api/tips', () => {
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
