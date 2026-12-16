import { mkdtemp, readFile, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readAll, writeAll } from './storage'
import type { StageConversation } from './types'

describe('tracker conversations storage', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'tracker-conv-storage-'))
    filePath = path.join(dir, 'tracker-conversations.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('initializes a missing file to an empty array', async () => {
    const items = await readAll(filePath)
    expect(items).toEqual([])
    expect(JSON.parse(await readFile(filePath, 'utf-8'))).toEqual([])
  })

  it('round-trips conversation entries', async () => {
    const seed: StageConversation[] = [
      {
        id: 'conv-1',
        trackerEntryId: 'entry-1',
        stage: 'Screen',
        title: 'Recruiter screen',
        occurredAt: '2026-09-01',
        participants: 'Maya (Recruiter)',
        summary: 'Strong match on backend Go/Node.',
        content: 'Maya: Tell me about yourself...',
        createdAt: '2026-09-01T10:00:00.000Z',
        updatedAt: '2026-09-01T10:00:00.000Z',
      },
    ]

    await writeAll(seed, filePath)
    expect(await readAll(filePath)).toEqual(seed)
  })

  it('throws on malformed JSON instead of discarding data', async () => {
    await writeFile(filePath, '{ broken json', 'utf-8')
    await expect(readAll(filePath)).rejects.toThrow()
  })
})
