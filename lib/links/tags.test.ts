import { describe, expect, it } from 'vitest'
import { filterByTags, normalizeTags, parseTagsInput } from './tags'
import type { LinkEntry } from './types'

const seedLink = (overrides: Partial<LinkEntry>): LinkEntry => ({
  id: '1',
  url: 'https://example.com',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

describe('links tag helpers', () => {
  it('normalizes tags by trimming, lowercasing, deduping, and dropping empty values', () => {
    expect(normalizeTags([' React ', 'DOCS', 'react', '', '   ', 'Docs'])).toEqual([
      'react',
      'docs',
    ])
    expect(normalizeTags(['', '   '])).toBeUndefined()
    expect(normalizeTags([])).toBeUndefined()
    expect(normalizeTags(undefined)).toBeUndefined()
  })

  it('parses comma-separated tags input', () => {
    expect(parseTagsInput(' React, nextjs , , system-design ')).toEqual([
      'React',
      'nextjs',
      'system-design',
    ])
    expect(parseTagsInput('   ')).toEqual([])
  })

  it('filters links by any selected tag (OR) and returns all when none selected', () => {
    const entries = [
      seedLink({ id: '1', tags: ['react', 'docs'] }),
      seedLink({ id: '2', tags: ['interview'] }),
      seedLink({ id: '3', tags: ['docs', 'interview'] }),
      seedLink({ id: '4' }),
    ]

    expect(filterByTags(entries, []).map((e) => e.id)).toEqual(['1', '2', '3', '4'])
    expect(filterByTags(entries, ['   ']).map((e) => e.id)).toEqual(['1', '2', '3', '4'])
    expect(filterByTags(entries, ['react']).map((e) => e.id)).toEqual(['1'])
    expect(filterByTags(entries, ['REACT', 'interview']).map((e) => e.id)).toEqual([
      '1',
      '2',
      '3',
    ])
    expect(filterByTags(entries, ['missing'])).toEqual([])
  })
})
