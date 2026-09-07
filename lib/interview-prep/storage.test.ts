import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readAll, writeAll } from './storage'
import type { InterviewRound } from './types'

describe('interview-prep storage', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'interview-prep-test-'))
    filePath = path.join(dir, 'interview-prep-rounds.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('initializes an empty list when the file does not exist yet', async () => {
    const rounds = await readAll(filePath)
    expect(rounds).toEqual([])
  })

  it('round-trips rounds through write and read', async () => {
    const round: InterviewRound = {
      id: '1',
      trackerEntryId: 'entry-1',
      roundType: 'Phone Screen',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    await writeAll([round], filePath)
    const rounds = await readAll(filePath)
    expect(rounds).toEqual([round])
  })

  it('throws on malformed JSON instead of silently discarding data', async () => {
    await writeAll([], filePath)
    const { writeFile } = await import('fs/promises')
    await writeFile(filePath, 'not json', 'utf-8')
    await expect(readAll(filePath)).rejects.toThrow()
  })
})
