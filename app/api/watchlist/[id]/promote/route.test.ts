import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/watchlist/service', () => ({
  promoteEntry: vi.fn(),
}))
import { promoteEntry } from '@/lib/watchlist/service'
import type { PromoteWatchlistResult } from '@/lib/watchlist/types'
import { POST } from './route'

function postRequest(body: unknown): Request {
  return new Request('http://localhost/api/watchlist/w1/promote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

const params = { params: Promise.resolve({ id: 'w1' }) }

describe('POST /api/watchlist/[id]/promote', () => {
  beforeEach(() => {
    vi.mocked(promoteEntry).mockReset()
  })

  it('promotes the watchlist entry and returns 201', async () => {
    const mockResult: PromoteWatchlistResult = {
      trackerEntry: {
        id: 't1',
        companyName: 'Orca AI',
        roleTitle: 'Senior Engineer',
        currentStage: 'Applied',
        stageHistory: [{ stage: 'Applied', enteredAt: '2026-01-01T00:00:00.000Z' }],
        techStack: ['TypeScript'],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      removedFromWatchlist: true,
    }
    vi.mocked(promoteEntry).mockResolvedValue(mockResult)

    const response = await POST(
      postRequest({
        roleTitle: 'Senior Engineer',
        techStack: ['TypeScript'],
        removeFromWatchlist: true,
      }),
      params,
    )

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual(mockResult)
    expect(promoteEntry).toHaveBeenCalledWith('w1', {
      roleTitle: 'Senior Engineer',
      techStack: ['TypeScript'],
      removeFromWatchlist: true,
    })
  })

  it('returns 404 when the watchlist entry does not exist', async () => {
    vi.mocked(promoteEntry).mockResolvedValue(null)

    const response = await POST(postRequest({ roleTitle: 'Engineer' }), params)

    expect(response.status).toBe(404)
  })

  it('returns 400 on invalid JSON', async () => {
    const request = new Request('http://localhost/api/watchlist/w1/promote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not-json',
    })

    const response = await POST(request, params)

    expect(response.status).toBe(400)
    expect(promoteEntry).not.toHaveBeenCalled()
  })

  it.each([
    ['body is not an object', ['bad']],
    ['roleTitle is missing', {}],
    ['roleTitle is blank', { roleTitle: '   ' }],
    ['roleTitle is not a string', { roleTitle: 123 }],
    ['currentStage is invalid', { roleTitle: 'Eng', currentStage: 'Unknown' }],
    ['workMode is invalid', { roleTitle: 'Eng', workMode: 'spaceship' }],
    ['companySize is invalid', { roleTitle: 'Eng', companySize: 'giant' }],
    ['referralSource is invalid', { roleTitle: 'Eng', referralSource: 'carrier-pigeon' }],
    ['techStack is not a string array', { roleTitle: 'Eng', techStack: ['ts', 1] }],
    ['removeFromWatchlist is not a boolean', { roleTitle: 'Eng', removeFromWatchlist: 'yes' }],
  ])('returns 400 when %s', async (_label, body) => {
    const response = await POST(postRequest(body), params)

    expect(response.status).toBe(400)
    expect(promoteEntry).not.toHaveBeenCalled()
  })
})
