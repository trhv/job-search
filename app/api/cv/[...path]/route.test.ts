import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/cv/service', () => ({
  readCvFile: vi.fn(),
}))

import { readCvFile } from '@/lib/cv/service'
import { GET } from './route'

function createParams(segments: string[]) {
  return { params: Promise.resolve({ path: segments }) }
}

describe('CV [...path] API route', () => {
  beforeEach(() => {
    vi.mocked(readCvFile).mockReset()
  })

  it('GET returns 200 with PDF bytes and inline disposition for a valid file', async () => {
    const pdfBytes = Buffer.from('%PDF-1.4\n%%EOF\n', 'utf-8')
    vi.mocked(readCvFile).mockResolvedValue({
      buffer: pdfBytes,
      filename: 'backend-cv.pdf',
      sizeBytes: pdfBytes.length,
      updatedAt: '2026-01-01T00:00:00.000Z',
    })

    const response = await GET(
      new Request('https://example.com/api/cv/2026/backend-cv.pdf'),
      createParams(['2026', 'backend-cv.pdf']),
    )

    expect(response.status).toBe(200)
    expect(readCvFile).toHaveBeenCalledWith('2026/backend-cv.pdf')
    expect(response.headers.get('Content-Type')).toBe('application/pdf')
    expect(response.headers.get('Content-Disposition')).toContain('inline;')
    expect(response.headers.get('Content-Disposition')).toContain('filename="backend-cv.pdf"')
    expect(response.headers.get('Cache-Control')).toBe('no-store')

    const body = Buffer.from(await response.arrayBuffer())
    expect(body.equals(pdfBytes)).toBe(true)
  })

  it('GET returns attachment disposition when download=1 is specified', async () => {
    const pdfBytes = Buffer.from('%PDF-1.4\n%%EOF\n', 'utf-8')
    vi.mocked(readCvFile).mockResolvedValue({
      buffer: pdfBytes,
      filename: 'My CV.pdf',
      sizeBytes: pdfBytes.length,
      updatedAt: '2026-01-01T00:00:00.000Z',
    })

    const response = await GET(
      new Request('https://example.com/api/cv/My%20CV.pdf?download=1'),
      createParams(['My CV.pdf']),
    )

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Disposition')).toContain('attachment;')
    expect(response.headers.get('Content-Disposition')).toContain('filename="My CV.pdf"')
  })

  it('GET safely encodes non-ASCII filenames in Content-Disposition', async () => {
    const pdfBytes = Buffer.from('%PDF-1.4\n%%EOF\n', 'utf-8')
    vi.mocked(readCvFile).mockResolvedValue({
      buffer: pdfBytes,
      filename: 'קורות-חיים.pdf',
      sizeBytes: pdfBytes.length,
      updatedAt: '2026-01-01T00:00:00.000Z',
    })

    const response = await GET(
      new Request('https://example.com/api/cv/hebrew.pdf'),
      createParams(['קורות-חיים.pdf']),
    )

    expect(response.status).toBe(200)
    const disposition = response.headers.get('Content-Disposition') ?? ''
    expect(disposition).toContain("filename*=UTF-8''")
    expect(disposition).toContain(encodeURIComponent('קורות-חיים.pdf'))
  })

  it('GET returns 404 when file is not found or rejected by service', async () => {
    vi.mocked(readCvFile).mockResolvedValue(null)

    const response = await GET(
      new Request('https://example.com/api/cv/missing.pdf'),
      createParams(['missing.pdf']),
    )

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: 'CV file not found' })
  })
})
