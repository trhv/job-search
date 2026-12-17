import { describe, expect, it } from 'vitest'
import { buildTrackerDraftFromWatchlist } from './promote'
import type { WatchlistEntry } from './types'

const seedEntry = (overrides: Partial<WatchlistEntry> = {}): WatchlistEntry => ({
  id: 'w1',
  companyName: 'Orca AI',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

describe('buildTrackerDraftFromWatchlist', () => {
  it('prefers careersUrl over websiteUrl and falls back to websiteUrl', () => {
    expect(
      buildTrackerDraftFromWatchlist(
        seedEntry({
          websiteUrl: 'https://orca-ai.io',
          careersUrl: 'https://orca-ai.io/careers',
        }),
      ).jobPostingUrl,
    ).toBe('https://orca-ai.io/careers')

    expect(
      buildTrackerDraftFromWatchlist(
        seedEntry({
          websiteUrl: ' https://orca-ai.io ',
          careersUrl: '   ',
        }),
      ).jobPostingUrl,
    ).toBe('https://orca-ai.io')

    expect(buildTrackerDraftFromWatchlist(seedEntry()).jobPostingUrl).toBeUndefined()
  })

  it('infers companySize from matching watchlist tags', () => {
    expect(
      buildTrackerDraftFromWatchlist(seedEntry({ tags: ['ai', 'Startup', 'maritime'] }))
        .companySize,
    ).toBe('startup')
    expect(
      buildTrackerDraftFromWatchlist(seedEntry({ tags: ['enterprise'] })).companySize,
    ).toBe('enterprise')
    expect(
      buildTrackerDraftFromWatchlist(seedEntry({ tags: ['ai', 'cyber'] })).companySize,
    ).toBeUndefined()
  })

  it('combines whyInterested and notes cleanly', () => {
    expect(
      buildTrackerDraftFromWatchlist(
        seedEntry({
          whyInterested: 'Maritime computer vision',
          notes: 'City: Tel Aviv',
        }),
      ).notes,
    ).toBe('Why interested: Maritime computer vision\n\nCity: Tel Aviv')

    expect(
      buildTrackerDraftFromWatchlist(seedEntry({ whyInterested: 'Great mission' })).notes,
    ).toBe('Why interested: Great mission')

    expect(buildTrackerDraftFromWatchlist(seedEntry({ notes: 'Referral via Dan' })).notes).toBe(
      'Referral via Dan',
    )

    expect(buildTrackerDraftFromWatchlist(seedEntry({ whyInterested: '  ', notes: '' })).notes).toBeUndefined()
  })
})
