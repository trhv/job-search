import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createEntry, deleteEntry, listEntries, refetchEntry, updateEntry } from './service'
import { writeAll } from './storage'
import type { LinkEntry } from './types'

vi.mock('./metadata', () => ({
  fetchMetadata: vi.fn(),
}))
import { fetchMetadata } from './metadata'

describe('links service', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'links-service-'))
    filePath = path.join(dir, 'links.json')
    vi.mocked(fetchMetadata).mockReset()
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('creates an entry with fetched metadata', async () => {
    vi.mocked(fetchMetadata).mockResolvedValue({
      title: 'Title',
      description: 'Desc',
      imageUrl: 'https://example.com/img.png',
    })

    const entry = await createEntry({ url: 'https://example.com' }, filePath)

    expect(entry.id).toBeTruthy()
    expect(entry.createdAt).toBe(entry.updatedAt)
    expect(entry.title).toBe('Title')
    expect(entry.fetchFailed).toBeFalsy()
  })

  it('creates an entry with fetchFailed=true when metadata fetch fails, and still saves it', async () => {
    vi.mocked(fetchMetadata).mockResolvedValue(null)

    const entry = await createEntry({ url: 'https://example.com' }, filePath)

    expect(entry.url).toBe('https://example.com')
    expect(entry.fetchFailed).toBe(true)
    expect(entry.title).toBeUndefined()
    expect(await listEntries(filePath)).toHaveLength(1)
  })

  it('creates an entry with a custom title, keeping fetched description/imageUrl', async () => {
    vi.mocked(fetchMetadata).mockResolvedValue({
      title: 'Scraped Title',
      description: 'Desc',
      imageUrl: 'https://example.com/img.png',
    })

    const entry = await createEntry({ url: 'https://example.com', title: '  My Title  ' }, filePath)

    expect(entry.title).toBe('My Title')
    expect(entry.titleIsCustom).toBe(true)
    expect(entry.description).toBe('Desc')
    expect(entry.imageUrl).toBe('https://example.com/img.png')
  })

  it('falls back to fetched title when no custom title is given', async () => {
    vi.mocked(fetchMetadata).mockResolvedValue({ title: 'Scraped Title' })

    const entry = await createEntry({ url: 'https://example.com' }, filePath)

    expect(entry.title).toBe('Scraped Title')
    expect(entry.titleIsCustom).toBeUndefined()
  })

  it('lists entries newest first', async () => {
    const seed: LinkEntry[] = [
      {
        id: 'old',
        url: 'https://old.com',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'new',
        url: 'https://new.com',
        createdAt: '2026-01-02T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
    ]
    await writeAll(seed, filePath)

    const entries = await listEntries(filePath)

    expect(entries.map((e) => e.id)).toEqual(['new', 'old'])
  })

  it('deletes an entry', async () => {
    vi.mocked(fetchMetadata).mockResolvedValue(null)
    const entry = await createEntry({ url: 'https://example.com' }, filePath)

    const deleted = await deleteEntry(entry.id, filePath)

    expect(deleted).toBe(true)
    expect(await listEntries(filePath)).toEqual([])
  })

  it('returns false when deleting an unknown id', async () => {
    const deleted = await deleteEntry('missing-id', filePath)
    expect(deleted).toBe(false)
  })

  it('refetches metadata for an existing entry, clearing fetchFailed on success', async () => {
    vi.mocked(fetchMetadata).mockResolvedValueOnce(null)
    const entry = await createEntry({ url: 'https://example.com' }, filePath)
    expect(entry.fetchFailed).toBe(true)

    vi.mocked(fetchMetadata).mockResolvedValueOnce({ title: 'Now Works' })
    const updated = await refetchEntry(entry.id, filePath)

    expect(updated?.fetchFailed).toBeFalsy()
    expect(updated?.title).toBe('Now Works')
    expect(updated?.id).toBe(entry.id)
    expect(updated?.createdAt).toBe(entry.createdAt)
  })

  it('returns null when refetching an unknown id', async () => {
    const result = await refetchEntry('missing-id', filePath)
    expect(result).toBeNull()
  })

  it('does not overwrite a custom title on refetch, but still refreshes description/imageUrl', async () => {
    vi.mocked(fetchMetadata).mockResolvedValueOnce({ title: 'Scraped' })
    const entry = await createEntry({ url: 'https://example.com', title: 'My Title' }, filePath)

    vi.mocked(fetchMetadata).mockResolvedValueOnce({
      title: 'New Scraped Title',
      description: 'New Desc',
    })
    const updated = await refetchEntry(entry.id, filePath)

    expect(updated?.title).toBe('My Title')
    expect(updated?.titleIsCustom).toBe(true)
    expect(updated?.description).toBe('New Desc')
  })

  it('updates an entry title, marking it as custom', async () => {
    vi.mocked(fetchMetadata).mockResolvedValue({ title: 'Scraped' })
    const entry = await createEntry({ url: 'https://example.com' }, filePath)

    const updated = await updateEntry(entry.id, { title: '  Renamed  ' }, filePath)

    expect(updated?.title).toBe('Renamed')
    expect(updated?.titleIsCustom).toBe(true)
    expect(updated?.id).toBe(entry.id)
  })

  it('returns null when updating an unknown id', async () => {
    const result = await updateEntry('missing-id', { title: 'New' }, filePath)
    expect(result).toBeNull()
  })

  it('does not lose data when two createEntry calls race (read happens after fetch resolves)', async () => {
    let resolveFirst!: (value: Awaited<ReturnType<typeof fetchMetadata>>) => void
    let resolveSecond!: (value: Awaited<ReturnType<typeof fetchMetadata>>) => void
    vi.mocked(fetchMetadata)
      .mockImplementationOnce(() => new Promise((resolve) => (resolveFirst = resolve)))
      .mockImplementationOnce(() => new Promise((resolve) => (resolveSecond = resolve)))

    const firstCall = createEntry({ url: 'https://first.com' }, filePath)
    const secondCall = createEntry({ url: 'https://second.com' }, filePath)

    // Second call's fetch resolves (and writes) before the first's, simulating
    // two concurrent requests completing out of order.
    resolveSecond({ title: 'Second' })
    await secondCall
    resolveFirst({ title: 'First' })
    await firstCall

    const entries = await listEntries(filePath)
    expect(entries).toHaveLength(2)
    expect(entries.map((e) => e.url).sort()).toEqual(['https://first.com', 'https://second.com'])
  })

  it('returns null from refetchEntry if the entry is deleted while metadata is being fetched', async () => {
    vi.mocked(fetchMetadata).mockResolvedValueOnce(null)
    const entry = await createEntry({ url: 'https://example.com' }, filePath)

    vi.mocked(fetchMetadata).mockImplementationOnce(async () => {
      // Simulate a concurrent delete completing while this fetch is in flight.
      await deleteEntry(entry.id, filePath)
      return { title: 'Should not persist' }
    })

    const result = await refetchEntry(entry.id, filePath)

    expect(result).toBeNull()
    expect(await listEntries(filePath)).toEqual([])
  })

  describe('tags', () => {
    it('normalizes tags on create and omits empty tags', async () => {
      vi.mocked(fetchMetadata).mockResolvedValue({ title: 'Example' })

      const tagged = await createEntry(
        { url: 'https://example.com', tags: [' React ', 'DOCS', 'react', '', '  '] },
        filePath,
      )
      expect(tagged.tags).toEqual(['react', 'docs'])

      const untagged = await createEntry(
        { url: 'https://other.example', tags: ['', '   '] },
        filePath,
      )
      expect(untagged.tags).toBeUndefined()
    })

    it('keeps existing title and titleIsCustom on a tags-only update', async () => {
      vi.mocked(fetchMetadata).mockResolvedValue({ title: 'Scraped Title' })
      const scraped = await createEntry({ url: 'https://example.com' }, filePath)

      const updatedScraped = await updateEntry(
        scraped.id,
        { tags: [' System-Design ', 'prep', 'system-design', ''] },
        filePath,
      )
      expect(updatedScraped?.title).toBe('Scraped Title')
      expect(updatedScraped?.titleIsCustom).toBeUndefined()
      expect(updatedScraped?.tags).toEqual(['system-design', 'prep'])

      const custom = await createEntry(
        { url: 'https://custom.example', title: 'My Custom Title', tags: ['old'] },
        filePath,
      )
      const updatedCustom = await updateEntry(custom.id, { tags: ['New Tag'] }, filePath)
      expect(updatedCustom?.title).toBe('My Custom Title')
      expect(updatedCustom?.titleIsCustom).toBe(true)
      expect(updatedCustom?.tags).toEqual(['new tag'])
    })

    it('keeps existing tags on a title-only update and clears tags when passed empty array', async () => {
      vi.mocked(fetchMetadata).mockResolvedValue({ title: 'Scraped' })
      const entry = await createEntry(
        { url: 'https://example.com', tags: ['react', 'docs'] },
        filePath,
      )

      const renamed = await updateEntry(entry.id, { title: 'Renamed' }, filePath)
      expect(renamed?.title).toBe('Renamed')
      expect(renamed?.titleIsCustom).toBe(true)
      expect(renamed?.tags).toEqual(['react', 'docs'])

      const cleared = await updateEntry(entry.id, { tags: [] }, filePath)
      expect(cleared?.title).toBe('Renamed')
      expect(cleared?.titleIsCustom).toBe(true)
      expect(cleared?.tags).toBeUndefined()
    })

    it('updates both title and tags together and preserves tags on refetch', async () => {
      vi.mocked(fetchMetadata).mockResolvedValueOnce({ title: 'Scraped' })
      const entry = await createEntry({ url: 'https://example.com' }, filePath)

      const updated = await updateEntry(
        entry.id,
        { title: '  Custom  ', tags: [' Prep ', 'PREP'] },
        filePath,
      )
      expect(updated?.title).toBe('Custom')
      expect(updated?.titleIsCustom).toBe(true)
      expect(updated?.tags).toEqual(['prep'])

      vi.mocked(fetchMetadata).mockResolvedValueOnce({ title: 'New Scraped', description: 'Desc' })
      const refetched = await refetchEntry(entry.id, filePath)
      expect(refetched?.tags).toEqual(['prep'])
      expect(refetched?.description).toBe('Desc')
    })
  })
})
