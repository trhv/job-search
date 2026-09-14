import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readAll, writeAll } from './storage'
import type { LinkEntry } from './types'

describe('links storage', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'links-test-'))
    filePath = path.join(dir, 'links.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('initializes an empty list when the file does not exist yet', async () => {
    const entries = await readAll(filePath)
    expect(entries).toEqual([])
  })

  it('round-trips entries through write and read', async () => {
    const entry: LinkEntry = {
      id: '1',
      url: 'https://example.com',
      title: 'Example',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    await writeAll([entry], filePath)
    const entries = await readAll(filePath)
    expect(entries).toEqual([entry])
  })

  it('throws on malformed JSON instead of silently discarding data', async () => {
    await writeAll([], filePath)
    const { writeFile } = await import('fs/promises')
    await writeFile(filePath, 'not json', 'utf-8')
    await expect(readAll(filePath)).rejects.toThrow()
  })
})
