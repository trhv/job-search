import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/watchlist/service', () => ({
  fillMissingLogos: vi.fn(),
}))
import { fillMissingLogos } from '@/lib/watchlist/service'
import { POST } from './route'

describe('POST /api/watchlist/logos', () => {
  beforeEach(() => {
    vi.mocked(fillMissingLogos).mockReset()
  })

  it('runs the backfill and returns how many logos were filled', async () => {
    vi.mocked(fillMissingLogos).mockResolvedValue(3)

    const response = await POST()

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ filled: 3 })
    expect(fillMissingLogos).toHaveBeenCalledOnce()
  })
})
