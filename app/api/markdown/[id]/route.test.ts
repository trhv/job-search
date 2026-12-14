import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MarkdownDoc } from '@/lib/markdown/types'

vi.mock('@/lib/markdown/service', () => ({
  getDocumentById: vi.fn(),
  deleteDocument: vi.fn(),
}))

import { deleteDocument, getDocumentById } from '@/lib/markdown/service'
import { DELETE, GET } from './route'

function createParams(id: string) {
  return { params: Promise.resolve({ id }) }
}

describe('Markdown [id] API route', () => {
  beforeEach(() => {
    vi.mocked(getDocumentById).mockReset()
    vi.mocked(deleteDocument).mockReset()
  })

  it('GET returns 200 with document when found', async () => {
    const mockDoc: MarkdownDoc = {
      id: 'workspace:README.md',
      title: 'README.md',
      source: 'workspace',
      content: '# Hello',
      sizeBytes: 7,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    vi.mocked(getDocumentById).mockResolvedValue(mockDoc)

    const response = await GET(new Request('https://example.com/api/markdown/workspace%3AREADME.md'), createParams('workspace%3AREADME.md'))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(mockDoc)
    expect(getDocumentById).toHaveBeenCalledWith('workspace:README.md')
  })

  it('GET returns 404 when document not found', async () => {
    vi.mocked(getDocumentById).mockResolvedValue(null)

    const response = await GET(new Request('https://example.com/api/markdown/missing'), createParams('missing'))
    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: 'Document not found' })
  })

  it('DELETE returns 400 when attempting to delete workspace file', async () => {
    const response = await DELETE(new Request('https://example.com/api/markdown/workspace%3AREADME.md'), createParams('workspace%3AREADME.md'))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Cannot delete workspace files' })
    expect(deleteDocument).not.toHaveBeenCalled()
  })

  it('DELETE returns 200 on successful deletion', async () => {
    vi.mocked(deleteDocument).mockResolvedValue(true)

    const response = await DELETE(new Request('https://example.com/api/markdown/doc-1'), createParams('doc-1'))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ success: true })
    expect(deleteDocument).toHaveBeenCalledWith('doc-1')
  })

  it('DELETE returns 404 when document to delete is not found', async () => {
    vi.mocked(deleteDocument).mockResolvedValue(false)

    const response = await DELETE(new Request('https://example.com/api/markdown/doc-1'), createParams('doc-1'))
    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: 'Document not found' })
  })
})
