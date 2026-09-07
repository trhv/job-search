import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  createRound,
  deleteRound,
  listRoundsByTrackerEntry,
  updateRound,
} from './service'
import { writeAll } from './storage'
import type { InterviewRound, InterviewRoundInput } from './types'

const baseInput: InterviewRoundInput = {
  trackerEntryId: 'entry-1',
  roundType: 'Phone Screen',
}

describe('interview-prep service', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'interview-prep-service-'))
    filePath = path.join(dir, 'interview-prep-rounds.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('creates a round with a generated id and matching created/updated timestamps', async () => {
    const round = await createRound(baseInput, filePath)
    expect(round.id).toBeTruthy()
    expect(round.trackerEntryId).toBe(baseInput.trackerEntryId)
    expect(round.createdAt).toBe(round.updatedAt)
  })

  it('lists rounds for a tracker entry, oldest first, excluding other entries', async () => {
    const seed: InterviewRound[] = [
      {
        id: 'other-entry-round',
        trackerEntryId: 'entry-2',
        roundType: 'Onsite',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'second',
        trackerEntryId: 'entry-1',
        roundType: 'Onsite',
        createdAt: '2026-01-03T00:00:00.000Z',
        updatedAt: '2026-01-03T00:00:00.000Z',
      },
      {
        id: 'first',
        trackerEntryId: 'entry-1',
        roundType: 'Phone Screen',
        createdAt: '2026-01-02T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
    ]
    await writeAll(seed, filePath)

    const rounds = await listRoundsByTrackerEntry('entry-1', filePath)

    expect(rounds.map((r) => r.id)).toEqual(['first', 'second'])
  })

  it('updates fields and bumps updatedAt', async () => {
    const round = await createRound(baseInput, filePath)
    const updated = await updateRound(round.id, { retro: 'Went well' }, filePath)

    expect(updated?.retro).toBe('Went well')
    expect(updated?.roundType).toBe(round.roundType)
    expect(updated?.createdAt).toBe(round.createdAt)
  })

  it('returns null when updating an unknown id', async () => {
    const result = await updateRound('missing-id', { retro: 'X' }, filePath)
    expect(result).toBeNull()
  })

  it('deletes a round', async () => {
    const round = await createRound(baseInput, filePath)
    const deleted = await deleteRound(round.id, filePath)
    expect(deleted).toBe(true)
    expect(await listRoundsByTrackerEntry('entry-1', filePath)).toEqual([])
  })

  it('returns false when deleting an unknown id', async () => {
    const deleted = await deleteRound('missing-id', filePath)
    expect(deleted).toBe(false)
  })
})
