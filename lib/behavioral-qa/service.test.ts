import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createEntry, deleteEntry, getEntry, listEntries, updateEntry } from './service'
import { writeAll } from './storage'
import type { BehavioralEntry, BehavioralEntryInput } from './types'

const baseInput: BehavioralEntryInput = {
  question: 'What is a hash map?',
  answer: 'A key-value data structure with average O(1) lookup.',
  tags: ['technical'],
}

describe('qa-bank service', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'qa-bank-service-'))
    filePath = path.join(dir, 'behavioral-qa.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('creates an entry with a generated id and matching created/updated timestamps', async () => {
    const entry = await createEntry(baseInput, filePath)
    expect(entry.id).toBeTruthy()
    expect(entry.question).toBe(baseInput.question)
    expect(entry.createdAt).toBe(entry.updatedAt)
  })

  it('lists entries newest first', async () => {
    const seed: BehavioralEntry[] = [
      {
        id: 'old',
        question: 'Old question',
        answer: 'Old answer',
        tags: [],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'new',
        question: 'New question',
        answer: 'New answer',
        tags: [],
        createdAt: '2026-01-02T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
    ]
    await writeAll(seed, filePath)

    const entries = await listEntries(filePath)

    expect(entries.map((e) => e.id)).toEqual(['new', 'old'])
  })

  it('gets an entry by id and returns null when missing', async () => {
    const entry = await createEntry(baseInput, filePath)
    expect(await getEntry(entry.id, filePath)).toEqual(entry)
    expect(await getEntry('missing-id', filePath)).toBeNull()
  })

  it('updates fields and bumps updatedAt', async () => {
    const entry = await createEntry(baseInput, filePath)
    const updated = await updateEntry(entry.id, { answer: 'Updated answer' }, filePath)

    expect(updated?.answer).toBe('Updated answer')
    expect(updated?.question).toBe(entry.question)
    expect(updated?.createdAt).toBe(entry.createdAt)
  })

  it('returns null when updating an unknown id', async () => {
    const result = await updateEntry('missing-id', { answer: 'X' }, filePath)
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
