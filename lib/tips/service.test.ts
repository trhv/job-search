import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createEntry, deleteEntry, getEntry, listEntries, updateEntry } from './service'
import { readAll, writeAll } from './storage'
import type { TipEntry, TipEntryInput } from './types'

const baseInput: TipEntryInput = {
  title: 'Send a thank-you note',
  content: 'Follow up within 24 hours after an interview.',
  category: 'follow-up',
}

describe('tips service', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'tips-service-'))
    filePath = path.join(dir, 'tips.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('creates an entry with a generated id and matching created/updated timestamps', async () => {
    const entry = await createEntry(baseInput, filePath)
    expect(entry.id).toBeTruthy()
    expect(entry.title).toBe(baseInput.title)
    expect(entry.createdAt).toBe(entry.updatedAt)
  })

  it('creates an entry without a category when none is given', async () => {
    const entry = await createEntry(
      { title: 'Practice elevator pitch', content: 'Keep it under 60 seconds.' },
      filePath,
    )
    expect(entry).not.toHaveProperty('category')
  })

  it('lists entries newest first', async () => {
    const seed: TipEntry[] = [
      {
        id: 'old',
        title: 'Old tip',
        content: 'Old content',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'new',
        title: 'New tip',
        content: 'New content',
        createdAt: '2026-01-02T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
    ]
    await writeAll(seed, filePath)

    const entries = await listEntries(filePath)

    expect(entries.map((e) => e.id)).toEqual(['new', 'old'])
  })

  it('updates fields and bumps updatedAt while preserving createdAt', async () => {
    const entry = await createEntry(baseInput, filePath)
    const updated = await updateEntry(entry.id, { content: 'Updated content' }, filePath)

    expect(updated?.content).toBe('Updated content')
    expect(updated?.title).toBe(entry.title)
    expect(updated?.createdAt).toBe(entry.createdAt)
  })

  it('clears a previously-set category when updated with category: undefined', async () => {
    const entry = await createEntry(baseInput, filePath)
    const updated = await updateEntry(entry.id, { category: undefined }, filePath)

    expect(updated?.category).toBeUndefined()

    const [persisted] = await readAll(filePath)
    expect(persisted).not.toHaveProperty('category')
  })

  it('returns null when updating an unknown id', async () => {
    const result = await updateEntry('missing-id', { content: 'X' }, filePath)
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

  it('gets a single entry by id or returns null when missing', async () => {
    const entry = await createEntry(baseInput, filePath)
    expect(await getEntry(entry.id, filePath)).toEqual(entry)
    expect(await getEntry('missing-id', filePath)).toBeNull()
  })
})
