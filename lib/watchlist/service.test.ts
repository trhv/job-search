import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readAll as readAllTracker } from '@/lib/tracker/storage'
import {
  createEntry,
  deleteEntry,
  fillMissingLogos,
  filterByTags,
  listEntries,
  normalizeTags,
  promoteEntry,
  reorderEntries,
  updateEntry,
} from './service'
import { readAll, writeAll } from './storage'

vi.mock('./logo', () => ({
  fetchLogo: vi.fn(),
}))
import { fetchLogo } from './logo'
import type { WatchlistEntry, WatchlistEntryInput } from './types'

const baseInput: WatchlistEntryInput = {
  companyName: 'Acme',
}

const seedEntry = (overrides: Partial<WatchlistEntry>): WatchlistEntry => ({
  id: 'e1',
  companyName: 'Acme',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

describe('watchlist service', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'watchlist-service-'))
    filePath = path.join(dir, 'watchlist.json')
    vi.mocked(fetchLogo).mockReset()
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('creates an entry with a generated id and timestamps', async () => {
    const entry = await createEntry(baseInput, filePath)
    expect(entry.id).toBeTruthy()
    expect(entry.createdAt).toBe(entry.updatedAt)
    expect(entry.companyName).toBe('Acme')
  })

  it('lists entries in stored order', async () => {
    await writeAll([seedEntry({ id: 'b' }), seedEntry({ id: 'a' }), seedEntry({ id: 'c' })], filePath)

    const entries = await listEntries(filePath)

    expect(entries.map((e) => e.id)).toEqual(['b', 'a', 'c'])
  })

  it('appends new entries to the bottom', async () => {
    await writeAll([seedEntry({ id: 'first' })], filePath)

    const entry = await createEntry(baseInput, filePath)

    expect((await listEntries(filePath)).map((e) => e.id)).toEqual(['first', entry.id])
  })

  describe('reorderEntries', () => {
    beforeEach(async () => {
      await writeAll([seedEntry({ id: 'a' }), seedEntry({ id: 'b' }), seedEntry({ id: 'c' })], filePath)
    })

    it('rewrites the list in the given order', async () => {
      const result = await reorderEntries(['c', 'a', 'b'], filePath)

      expect(result?.map((e) => e.id)).toEqual(['c', 'a', 'b'])
      expect((await readAll(filePath)).map((e) => e.id)).toEqual(['c', 'a', 'b'])
    })

    it.each([
      ['a missing id', ['c', 'a']],
      ['an unknown id', ['c', 'a', 'x']],
      ['an extra id', ['c', 'a', 'b', 'x']],
      ['a duplicate id', ['c', 'a', 'a']],
    ])('rejects %s and leaves the file alone', async (_label, ids) => {
      expect(await reorderEntries(ids, filePath)).toBeNull()
      expect((await readAll(filePath)).map((e) => e.id)).toEqual(['a', 'b', 'c'])
    })
  })

  it('updates an entry and bumps updatedAt', async () => {
    const entry = await createEntry(baseInput, filePath)
    const updated = await updateEntry(entry.id, { companyName: 'Acme Corp' }, filePath)

    expect(updated?.companyName).toBe('Acme Corp')
    expect(updated?.id).toBe(entry.id)
    expect(updated?.createdAt).toBe(entry.createdAt)
  })

  it('returns null when updating an unknown id', async () => {
    const result = await updateEntry('missing-id', { companyName: 'X' }, filePath)
    expect(result).toBeNull()
  })

  it('deletes an entry', async () => {
    const entry = await createEntry(baseInput, filePath)
    const deleted = await deleteEntry(entry.id, filePath)
    expect(deleted).toBe(true)
    expect(await listEntries(filePath)).toEqual([])
  })

  it('returns false when deleting an unknown id', async () => {
    const deleted = await deleteEntry('missing-id', filePath)
    expect(deleted).toBe(false)
  })

  describe('logos', () => {
    it('fetches a logo on create when a website is given', async () => {
      vi.mocked(fetchLogo).mockResolvedValue('https://acme.com/touch.png')

      const entry = await createEntry({ ...baseInput, websiteUrl: ' https://acme.com ' }, filePath)

      expect(fetchLogo).toHaveBeenCalledWith('https://acme.com')
      expect(entry.logoUrl).toBe('https://acme.com/touch.png')
      expect((await readAll(filePath))[0].logoUrl).toBe('https://acme.com/touch.png')
    })

    it('does not fetch on create without a website, and still saves when the fetch fails', async () => {
      const noSite = await createEntry({ ...baseInput, websiteUrl: '' }, filePath)
      expect(fetchLogo).not.toHaveBeenCalled()
      expect(noSite.logoUrl).toBeUndefined()

      vi.mocked(fetchLogo).mockResolvedValue(null)
      const failed = await createEntry({ ...baseInput, websiteUrl: 'https://down.example' }, filePath)
      expect(failed.logoUrl).toBeUndefined()
      expect(await readAll(filePath)).toHaveLength(2)
    })

    it('ignores a client-supplied logoUrl', async () => {
      const input = { ...baseInput, logoUrl: 'https://evil.example/x.png' } as WatchlistEntryInput

      const entry = await createEntry(input, filePath)

      expect(entry.logoUrl).toBeUndefined()
    })

    it('keeps the existing logo when the website is unchanged', async () => {
      await writeAll(
        [seedEntry({ websiteUrl: 'https://acme.com', logoUrl: 'https://acme.com/old.png' })],
        filePath,
      )

      const updated = await updateEntry(
        'e1',
        { companyName: 'Acme Corp', websiteUrl: 'https://acme.com', logoUrl: 'ignored' } as Partial<WatchlistEntryInput>,
        filePath,
      )

      expect(fetchLogo).not.toHaveBeenCalled()
      expect(updated?.logoUrl).toBe('https://acme.com/old.png')
    })

    it('re-fetches the logo when the website changes', async () => {
      await writeAll(
        [seedEntry({ websiteUrl: 'https://acme.com', logoUrl: 'https://acme.com/old.png' })],
        filePath,
      )
      vi.mocked(fetchLogo).mockResolvedValue('https://acme.io/new.png')

      const updated = await updateEntry('e1', { websiteUrl: 'https://acme.io' }, filePath)

      expect(fetchLogo).toHaveBeenCalledWith('https://acme.io')
      expect(updated?.logoUrl).toBe('https://acme.io/new.png')
    })

    it('clears the logo when the website is removed', async () => {
      await writeAll(
        [seedEntry({ websiteUrl: 'https://acme.com', logoUrl: 'https://acme.com/old.png' })],
        filePath,
      )

      const updated = await updateEntry('e1', { websiteUrl: '' }, filePath)

      expect(fetchLogo).not.toHaveBeenCalled()
      expect(updated?.logoUrl).toBeUndefined()
      expect((await readAll(filePath))[0].logoUrl).toBeUndefined()
    })

    it('retries the logo on update when the entry has none yet', async () => {
      await writeAll([seedEntry({ websiteUrl: 'https://acme.com' })], filePath)
      vi.mocked(fetchLogo).mockResolvedValue('https://acme.com/touch.png')

      const updated = await updateEntry('e1', { notes: 'hi' }, filePath)

      expect(fetchLogo).toHaveBeenCalledWith('https://acme.com')
      expect(updated?.logoUrl).toBe('https://acme.com/touch.png')
      expect(updated?.notes).toBe('hi')
    })

    it('fillMissingLogos only fetches entries with a website and no logo', async () => {
      await writeAll(
        [
          seedEntry({ id: 'has-logo', websiteUrl: 'https://a.com', logoUrl: 'https://a.com/x.png' }),
          seedEntry({ id: 'no-site' }),
          seedEntry({ id: 'missing', websiteUrl: 'https://b.com' }),
          seedEntry({ id: 'fails', websiteUrl: 'https://c.com' }),
        ],
        filePath,
      )
      vi.mocked(fetchLogo).mockImplementation(async (url) =>
        url === 'https://b.com' ? 'https://b.com/touch.png' : null,
      )

      const filled = await fillMissingLogos(filePath)

      expect(filled).toBe(1)
      expect(vi.mocked(fetchLogo).mock.calls.map(([url]) => url).sort()).toEqual([
        'https://b.com',
        'https://c.com',
      ])
      const byId = new Map((await readAll(filePath)).map((e) => [e.id, e]))
      expect(byId.get('missing')?.logoUrl).toBe('https://b.com/touch.png')
      expect(byId.get('has-logo')?.logoUrl).toBe('https://a.com/x.png')
      expect(byId.get('fails')?.logoUrl).toBeUndefined()
    })

    it('fillMissingLogos returns 0 and leaves the file alone when nothing is missing', async () => {
      const seed = [seedEntry({ websiteUrl: 'https://a.com', logoUrl: 'https://a.com/x.png' })]
      await writeAll(seed, filePath)

      expect(await fillMissingLogos(filePath)).toBe(0)
      expect(fetchLogo).not.toHaveBeenCalled()
      expect(await readAll(filePath)).toEqual(seed)
    })
  })

  describe('tags', () => {
    it('normalizes tags (trim, lowercase, dedupe, drop empty)', () => {
      expect(normalizeTags([' Startup ', 'AI', 'startup', '', '  ', 'ai'])).toEqual([
        'startup',
        'ai',
      ])
      expect(normalizeTags(['', '   '])).toBeUndefined()
      expect(normalizeTags(undefined)).toBeUndefined()
    })

    it('normalizes tags on create and omits empty tags', async () => {
      const tagged = await createEntry(
        { ...baseInput, tags: [' Startup ', 'cyber', 'STARTUP', ''] },
        filePath,
      )
      expect(tagged.tags).toEqual(['startup', 'cyber'])

      const untagged = await createEntry({ ...baseInput, tags: ['  '] }, filePath)
      expect(untagged.tags).toBeUndefined()
    })

    it('preserves existing tags on partial update and clears them when passed empty', async () => {
      const entry = await createEntry({ ...baseInput, tags: ['startup'] }, filePath)

      const kept = await updateEntry(entry.id, { notes: 'updated' }, filePath)
      expect(kept?.tags).toEqual(['startup'])

      const changed = await updateEntry(entry.id, { tags: [' AI ', 'Startup'] }, filePath)
      expect(changed?.tags).toEqual(['ai', 'startup'])

      const cleared = await updateEntry(entry.id, { tags: [] }, filePath)
      expect(cleared?.tags).toBeUndefined()
    })

    it('filterByTags returns all when no tags selected and matches any selected tag', () => {
      const entries = [
        seedEntry({ id: '1', tags: ['startup', 'ai'] }),
        seedEntry({ id: '2', tags: ['cyber'] }),
        seedEntry({ id: '3' }),
      ]
      expect(filterByTags(entries, []).map((e) => e.id)).toEqual(['1', '2', '3'])
      expect(filterByTags(entries, ['startup']).map((e) => e.id)).toEqual(['1'])
      expect(filterByTags(entries, ['STARTUP', 'cyber']).map((e) => e.id)).toEqual(['1', '2'])
      expect(filterByTags(entries, ['fintech'])).toEqual([])
    })
  })

  describe('promoteEntry', () => {
    let trackerFilePath: string

    beforeEach(() => {
      trackerFilePath = path.join(dir, 'tracker.json')
    })

    it('creates a tracker entry from watchlist defaults and removes the watchlist entry by default', async () => {
      await writeAll(
        [
          seedEntry({
            id: 'w1',
            companyName: 'Orca AI',
            websiteUrl: 'https://orca-ai.io',
            careersUrl: 'https://orca-ai.io/careers',
            whyInterested: 'Maritime AI',
            notes: 'Tel Aviv office',
            tags: ['startup', 'ai'],
          }),
          seedEntry({ id: 'w2', companyName: 'BigID' }),
        ],
        filePath,
      )

      const result = await promoteEntry(
        'w1',
        { roleTitle: '  Senior Backend Engineer  ' },
        { watchlistFilePath: filePath, trackerFilePath },
      )

      expect(result).not.toBeNull()
      expect(result?.removedFromWatchlist).toBe(true)
      expect(result?.trackerEntry).toMatchObject({
        companyName: 'Orca AI',
        roleTitle: 'Senior Backend Engineer',
        jobPostingUrl: 'https://orca-ai.io/careers',
        currentStage: 'Applied',
        companySize: 'startup',
        techStack: [],
        notes: 'Why interested: Maritime AI\n\nTel Aviv office',
      })
      expect(result?.trackerEntry.stageHistory).toHaveLength(1)
      expect(result?.trackerEntry.stageHistory[0].stage).toBe('Applied')

      const remainingWatchlist = await readAll(filePath)
      expect(remainingWatchlist.map((e) => e.id)).toEqual(['w2'])

      const trackerEntries = await readAllTracker(trackerFilePath)
      expect(trackerEntries).toHaveLength(1)
      expect(trackerEntries[0].id).toBe(result?.trackerEntry.id)
    })

    it('keeps the watchlist entry when removeFromWatchlist is false and respects explicit overrides', async () => {
      await writeAll(
        [
          seedEntry({
            id: 'w1',
            companyName: 'Acme',
            careersUrl: 'https://acme.com/careers',
            notes: 'Old note',
            tags: ['startup'],
          }),
        ],
        filePath,
      )

      const result = await promoteEntry(
        'w1',
        {
          companyName: 'Acme Corp',
          roleTitle: 'Staff Engineer',
          jobPostingUrl: 'https://acme.com/jobs/123',
          currentStage: 'Screen',
          workMode: 'hybrid',
          companySize: 'mid',
          techStack: [' TypeScript ', '', 'Go'],
          referralSource: 'referral',
          notes: '',
          removeFromWatchlist: false,
        },
        { watchlistFilePath: filePath, trackerFilePath },
      )

      expect(result?.removedFromWatchlist).toBe(false)
      expect(result?.trackerEntry).toMatchObject({
        companyName: 'Acme Corp',
        roleTitle: 'Staff Engineer',
        jobPostingUrl: 'https://acme.com/jobs/123',
        currentStage: 'Screen',
        workMode: 'hybrid',
        companySize: 'mid',
        techStack: ['TypeScript', 'Go'],
        referralSource: 'referral',
      })
      expect(result?.trackerEntry.notes).toBeUndefined()
      expect((await readAll(filePath)).map((e) => e.id)).toEqual(['w1'])
    })

    it('returns null and leaves tracker untouched when the watchlist entry does not exist', async () => {
      const result = await promoteEntry(
        'missing',
        { roleTitle: 'Engineer' },
        { watchlistFilePath: filePath, trackerFilePath },
      )

      expect(result).toBeNull()
      expect(await readAllTracker(trackerFilePath)).toEqual([])
    })
  })
})
