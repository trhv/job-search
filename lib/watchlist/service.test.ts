import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createEntry, deleteEntry, fillMissingLogos, listEntries, updateEntry } from './service'
import { readAll, writeAll } from './storage'

vi.mock('./logo', () => ({
  fetchLogo: vi.fn(),
}))
import { fetchLogo } from './logo'
import type { WatchlistEntry, WatchlistEntryInput } from './types'

const baseInput: WatchlistEntryInput = {
  companyName: 'Acme',
  priority: 'medium',
}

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

  it('lists entries sorted by priority (high, medium, low), newest first within a tier', async () => {
    const seed: WatchlistEntry[] = [
      {
        id: 'low',
        companyName: 'Low Co',
        priority: 'low',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'high-old',
        companyName: 'High Old',
        priority: 'high',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'high-new',
        companyName: 'High New',
        priority: 'high',
        createdAt: '2026-01-02T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
    ]
    await writeAll(seed, filePath)

    const entries = await listEntries(filePath)

    expect(entries.map((e) => e.id)).toEqual(['high-new', 'high-old', 'low'])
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
    const seedEntry = (overrides: Partial<WatchlistEntry>): WatchlistEntry => ({
      id: 'e1',
      companyName: 'Acme',
      priority: 'medium',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      ...overrides,
    })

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
})
