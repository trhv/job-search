import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createEntry, deleteEntry, getEntry, listEntries, updateEntry } from './service'
import { writeAll } from './storage'
import type { TrackerEntry, TrackerEntryInput } from './types'

const baseInput: TrackerEntryInput = {
  companyName: 'Acme',
  roleTitle: 'Backend Engineer',
  techStack: ['node'],
}

describe('tracker service', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'tracker-service-'))
    filePath = path.join(dir, 'tracker.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('creates an entry defaulted to Applied with a single stage history event', async () => {
    const entry = await createEntry(baseInput, filePath)
    expect(entry.id).toBeTruthy()
    expect(entry.currentStage).toBe('Applied')
    expect(entry.stageHistory).toEqual([{ stage: 'Applied', enteredAt: entry.createdAt }])
    expect(entry.createdAt).toBe(entry.updatedAt)
  })

  it('creates an entry with an explicit starting stage', async () => {
    const entry = await createEntry({ ...baseInput, currentStage: 'Interview' }, filePath)
    expect(entry.currentStage).toBe('Interview')
    expect(entry.stageHistory).toEqual([{ stage: 'Interview', enteredAt: entry.createdAt }])
  })

  it('lists entries newest first', async () => {
    const seed: TrackerEntry[] = [
      {
        id: 'old',
        companyName: 'Old Co',
        roleTitle: 'Eng',
        currentStage: 'Applied',
        stageHistory: [{ stage: 'Applied', enteredAt: '2026-01-01T00:00:00.000Z' }],
        techStack: [],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'new',
        companyName: 'New Co',
        roleTitle: 'Eng',
        currentStage: 'Applied',
        stageHistory: [{ stage: 'Applied', enteredAt: '2026-01-02T00:00:00.000Z' }],
        techStack: [],
        createdAt: '2026-01-02T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
    ]
    await writeAll(seed, filePath)

    const entries = await listEntries(filePath)

    expect(entries.map((e) => e.id)).toEqual(['new', 'old'])
  })

  it('appends a stage history event when currentStage changes', async () => {
    const entry = await createEntry(baseInput, filePath)
    const updated = await updateEntry(entry.id, { currentStage: 'Screen' }, filePath)

    expect(updated?.currentStage).toBe('Screen')
    expect(updated?.stageHistory).toHaveLength(2)
    expect(updated?.stageHistory[1].stage).toBe('Screen')
  })

  it('does not append a stage history event for a no-op stage update', async () => {
    const entry = await createEntry(baseInput, filePath)
    const updated = await updateEntry(entry.id, { currentStage: 'Applied' }, filePath)

    expect(updated?.stageHistory).toHaveLength(1)
  })

  it('updates non-stage fields without touching stage history', async () => {
    const entry = await createEntry(baseInput, filePath)
    const updated = await updateEntry(entry.id, { companyName: 'Acme Corp' }, filePath)

    expect(updated?.companyName).toBe('Acme Corp')
    expect(updated?.stageHistory).toHaveLength(1)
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

  it('gets a single entry by id or returns null if missing', async () => {
    const entry = await createEntry(baseInput, filePath)
    expect(await getEntry(entry.id, filePath)).toEqual(entry)
    expect(await getEntry('missing-id', filePath)).toBeNull()
  })
})
