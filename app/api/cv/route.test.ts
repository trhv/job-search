import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CvFile } from '@/lib/cv/types'

vi.mock('@/lib/cv/service', () => ({
  listCvFiles: vi.fn(),
}))

import { listCvFiles } from '@/lib/cv/service'
import { GET } from './route'

describe('CV API route', () => {
  beforeEach(() => {
    vi.mocked(listCvFiles).mockReset()
  })

  it('GET returns list of CV PDFs with no-store cache header', async () => {
    const mockFiles: CvFile[] = [
      {
        id: 'resume-2026.pdf',
        name: 'resume-2026',
        filename: 'resume-2026.pdf',
        relativePath: 'resume-2026.pdf',
        sizeBytes: 2048,
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ]
    vi.mocked(listCvFiles).mockResolvedValue(mockFiles)

    const response = await GET()
    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(await response.json()).toEqual(mockFiles)
  })
})
