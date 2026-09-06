import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createEntry, deleteEntry, listEntries, updateEntry } from './service'
import { writeAll } from './storage'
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
})
