import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  createConversation,
  deleteConversation,
  deleteConversationsByTrackerEntry,
  getConversationCountsByEntry,
  listConversationsByTrackerEntry,
  updateConversation,
} from './service'
import { readAll, writeAll } from './storage'
import type { StageConversation } from './types'

describe('tracker conversations service', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'tracker-conv-service-'))
    filePath = path.join(dir, 'tracker-conversations.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('creates a conversation with trimmed fields and default occurredAt', async () => {
    const created = await createConversation(
      {
        trackerEntryId: 'entry-1',
        stage: 'Screen',
        title: '  Recruiter call  ',
        participants: '  Maya Levy  ',
        summary: '   ',
        content: '  Full transcript text  ',
      },
      filePath,
    )

    expect(created.id).toBeTruthy()
    expect(created.trackerEntryId).toBe('entry-1')
    expect(created.stage).toBe('Screen')
    expect(created.title).toBe('Recruiter call')
    expect(created.participants).toBe('Maya Levy')
    expect(created.summary).toBeUndefined()
    expect(created.content).toBe('Full transcript text')
    expect(created.occurredAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(created.createdAt).toBe(created.updatedAt)
  })

  it('lists conversations for a tracker entry in chronological order with createdAt tie-breaker', async () => {
    const seed: StageConversation[] = [
      {
        id: 'late',
        trackerEntryId: 'entry-1',
        stage: 'Offer',
        title: 'Offer discussion',
        occurredAt: '2026-09-15',
        content: 'Comp details',
        createdAt: '2026-09-15T12:00:00.000Z',
        updatedAt: '2026-09-15T12:00:00.000Z',
      },
      {
        id: 'other-app',
        trackerEntryId: 'entry-2',
        stage: 'Screen',
        title: 'Other company screen',
        occurredAt: '2026-09-01',
        content: 'Should not appear',
        createdAt: '2026-09-01T08:00:00.000Z',
        updatedAt: '2026-09-01T08:00:00.000Z',
      },
      {
        id: 'same-day-2',
        trackerEntryId: 'entry-1',
        stage: 'Interview',
        title: 'System design',
        occurredAt: '2026-09-05',
        content: 'Second round of day',
        createdAt: '2026-09-05T15:00:00.000Z',
        updatedAt: '2026-09-05T15:00:00.000Z',
      },
      {
        id: 'same-day-1',
        trackerEntryId: 'entry-1',
        stage: 'Screen',
        title: 'Hiring manager chat',
        occurredAt: '2026-09-05',
        content: 'First round of day',
        createdAt: '2026-09-05T09:00:00.000Z',
        updatedAt: '2026-09-05T09:00:00.000Z',
      },
    ]
    await writeAll(seed, filePath)

    const items = await listConversationsByTrackerEntry('entry-1', filePath)
    expect(items.map((c) => c.id)).toEqual(['same-day-1', 'same-day-2', 'late'])
  })

  it('computes conversation counts grouped by trackerEntryId', async () => {
    await createConversation(
      { trackerEntryId: 'entry-1', stage: 'Screen', title: 'One', content: 'A' },
      filePath,
    )
    await createConversation(
      { trackerEntryId: 'entry-1', stage: 'Interview', title: 'Two', content: 'B' },
      filePath,
    )
    await createConversation(
      { trackerEntryId: 'entry-2', stage: 'Applied', title: 'Three', content: 'C' },
      filePath,
    )

    expect(await getConversationCountsByEntry(filePath)).toEqual({
      'entry-1': 2,
      'entry-2': 1,
    })
  })

  it('updates fields while preserving immutable fields and clearing blank optional fields', async () => {
    const created = await createConversation(
      {
        trackerEntryId: 'entry-1',
        stage: 'Screen',
        title: 'Initial screen',
        occurredAt: '2026-09-01',
        participants: 'Maya',
        summary: 'Went well',
        content: 'Original transcript',
      },
      filePath,
    )

    const updated = await updateConversation(
      created.id,
      {
        stage: 'Interview',
        title: '  Updated title  ',
        participants: '   ',
        summary: 'New summary',
        content: 'Updated transcript',
      },
      filePath,
    )

    expect(updated).not.toBeNull()
    expect(updated?.id).toBe(created.id)
    expect(updated?.trackerEntryId).toBe('entry-1')
    expect(updated?.createdAt).toBe(created.createdAt)
    expect(updated?.stage).toBe('Interview')
    expect(updated?.title).toBe('Updated title')
    expect(updated?.occurredAt).toBe('2026-09-01')
    expect(updated?.participants).toBeUndefined()
    expect(updated?.summary).toBe('New summary')
    expect(updated?.content).toBe('Updated transcript')
  })

  it('returns null when updating an unknown id', async () => {
    expect(await updateConversation('missing', { title: 'X' }, filePath)).toBeNull()
  })

  it('deletes a single conversation by id', async () => {
    const created = await createConversation(
      { trackerEntryId: 'entry-1', stage: 'Screen', title: 'Call', content: 'Notes' },
      filePath,
    )

    expect(await deleteConversation(created.id, filePath)).toBe(true)
    expect(await deleteConversation(created.id, filePath)).toBe(false)
    expect(await readAll(filePath)).toEqual([])
  })

  it('cascade deletes all conversations belonging to a tracker entry', async () => {
    await createConversation(
      { trackerEntryId: 'entry-1', stage: 'Screen', title: 'One', content: 'A' },
      filePath,
    )
    await createConversation(
      { trackerEntryId: 'entry-1', stage: 'Interview', title: 'Two', content: 'B' },
      filePath,
    )
    const kept = await createConversation(
      { trackerEntryId: 'entry-2', stage: 'Applied', title: 'Keep', content: 'C' },
      filePath,
    )

    const removed = await deleteConversationsByTrackerEntry('entry-1', filePath)
    expect(removed).toBe(2)
    expect((await readAll(filePath)).map((c) => c.id)).toEqual([kept.id])
  })
})
