import { mkdtemp, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readAll, writeAll } from './storage'
import type { TipEntry } from './types'

describe('tips storage', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'tips-test-'))
    filePath = path.join(dir, 'tips.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('initializes an empty list when the file does not exist yet', async () => {
    const entries = await readAll(filePath)
    expect(entries).toEqual([])
  })

  it('round-trips entries through write and read, including one without a category', async () => {
    const entry: TipEntry = {
      id: '1',
      title: 'Send a thank-you note',
      content: 'Follow up within 24 hours after an interview.',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    await writeAll([entry], filePath)
    const entries = await readAll(filePath)
    expect(entries).toEqual([entry])
    expect(entries[0]).not.toHaveProperty('category')
  })

  it('throws on malformed JSON instead of silently discarding data', async () => {
    await writeAll([], filePath)
    await writeFile(filePath, 'not json', 'utf-8')
    await expect(readAll(filePath)).rejects.toThrow()
  })
})
