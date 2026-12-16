import { describe, expect, it } from 'vitest'
import { getEntryNavigation } from './navigation'
import type { BehavioralEntry } from './types'

function makeEntry(id: string, question: string): BehavioralEntry {
  return {
    id,
    question,
    answer: `Answer for ${id}`,
    tags: [],
    createdAt: '2026-12-14T16:48:07.000Z',
    updatedAt: '2026-12-14T16:48:07.000Z',
  }
}

const entries = [
  makeEntry('first', 'Question 1'),
  makeEntry('second', 'Question 2'),
  makeEntry('third', 'Question 3'),
]

describe('getEntryNavigation', () => {
  it('returns null entry and zero position when id is not found', () => {
    expect(getEntryNavigation(entries, 'missing')).toEqual({
      entry: null,
      position: 0,
      total: 3,
      prev: null,
      next: null,
    })
  })

  it('returns null prev for the first entry', () => {
    const nav = getEntryNavigation(entries, 'first')
    expect(nav.entry?.id).toBe('first')
    expect(nav.position).toBe(1)
    expect(nav.total).toBe(3)
    expect(nav.prev).toBeNull()
    expect(nav.next?.id).toBe('second')
  })

  it('returns both prev and next for a middle entry', () => {
    const nav = getEntryNavigation(entries, 'second')
    expect(nav.entry?.id).toBe('second')
    expect(nav.position).toBe(2)
    expect(nav.total).toBe(3)
    expect(nav.prev?.id).toBe('first')
    expect(nav.next?.id).toBe('third')
  })

  it('returns null next for the last entry', () => {
    const nav = getEntryNavigation(entries, 'third')
    expect(nav.entry?.id).toBe('third')
    expect(nav.position).toBe(3)
    expect(nav.total).toBe(3)
    expect(nav.prev?.id).toBe('second')
    expect(nav.next).toBeNull()
  })

  it('returns null prev and next for a single-entry list', () => {
    const nav = getEntryNavigation([entries[0]], 'first')
    expect(nav.entry?.id).toBe('first')
    expect(nav.position).toBe(1)
    expect(nav.total).toBe(1)
    expect(nav.prev).toBeNull()
    expect(nav.next).toBeNull()
  })
})
