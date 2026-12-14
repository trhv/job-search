import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MarkdownDoc, MarkdownDocSummary } from '@/lib/markdown/types'

vi.mock('@/lib/markdown/service', () => ({
  listDocumentSummaries: vi.fn(),
  createDocument: vi.fn(),
}))

import { createDocument, listDocumentSummaries } from '@/lib/markdown/service'
import { GET, POST } from './route'

function jsonRequest(body: unknown): Request {
  return new Request('https://example.com/api/markdown', {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

describe('Markdown API route', () => {
  beforeEach(() => {
    vi.mocked(listDocumentSummaries).mockReset()
    vi.mocked(createDocument).mockReset()
  })

  it('GET returns list of document summaries', async () => {
    const mockSummaries: MarkdownDocSummary[] = [
      {
        id: 'workspace:README.md',
        title: 'README.md',
        filename: 'README.md',
        source: 'workspace',
        sizeBytes: 100,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ]
    vi.mocked(listDocumentSummaries).mockResolvedValue(mockSummaries)

    const response = await GET()
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(mockSummaries)
  })

  it('POST returns 400 when body is malformed JSON', async () => {
    const response = await POST(new Request('https://example.com/api/markdown', {
      method: 'POST',
      body: 'invalid-json',
    }))
    expect(response.status).toBe(400)
  })

  it('POST returns 400 when content is missing', async () => {
    const response = await POST(jsonRequest({ title: 'Test Title' }))
    expect(response.status).toBe(400)
    expect(createDocument).not.toHaveBeenCalled()
  })

  it('POST returns 400 when both title and filename are missing', async () => {
    const response = await POST(jsonRequest({ content: '# Content' }))
    expect(response.status).toBe(400)
    expect(createDocument).not.toHaveBeenCalled()
  })

  it('POST creates document when valid', async () => {
    const mockDoc: MarkdownDoc = {
      id: 'uuid-1',
      title: 'My Doc',
      filename: 'doc.md',
      source: 'uploaded',
      content: '# Hello',
      sizeBytes: 7,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    vi.mocked(createDocument).mockResolvedValue(mockDoc)

    const response = await POST(jsonRequest({
      title: 'My Doc',
      filename: 'doc.md',
      content: '# Hello',
    }))

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual(mockDoc)
    expect(createDocument).toHaveBeenCalledWith({
      title: 'My Doc',
      filename: 'doc.md',
      content: '# Hello',
    })
  })
})
