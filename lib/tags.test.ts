import { describe, expect, it } from 'vitest'
import { collectTags, filterByTags, isTagSelected, normalizeTag, toggleTag } from './tags'

describe('tags helpers', () => {
  it('normalizes tags by trimming and lowercasing', () => {
    expect(normalizeTag('  System-Design  ')).toBe('system-design')
    expect(normalizeTag('   ')).toBe('')
  })

  it('collects unique sorted normalized tags across entries', () => {
    const entries = [
      { id: '1', tags: ['STAR', ' conflict ', ''] },
      { id: '2', tags: ['architecture', 'star'] },
      { id: '3', tags: [] },
      { id: '4' },
    ]
    expect(collectTags(entries)).toEqual(['architecture', 'conflict', 'star'])
  })

  it('toggles tags case-insensitively and ignores blank values', () => {
    expect(toggleTag([], ' Architecture ')).toEqual(['architecture'])
    expect(toggleTag(['architecture'], 'conflict')).toEqual(['architecture', 'conflict'])
    expect(toggleTag(['architecture', 'conflict'], 'ARCHITECTURE')).toEqual(['conflict'])
    expect(toggleTag(['conflict'], '   ')).toEqual(['conflict'])
  })

  it('checks whether a tag is selected case-insensitively', () => {
    expect(isTagSelected(['system-design'], 'System-Design')).toBe(true)
    expect(isTagSelected(['system-design'], '  system-design ')).toBe(true)
    expect(isTagSelected(['system-design'], 'behavioral')).toBe(false)
    expect(isTagSelected(['system-design'], '  ')).toBe(false)
  })

  it('filters entries by any matching selected tag (OR) and handles empty selection', () => {
    const entries = [
      { id: '1', tags: ['Behavioral', 'STAR'] },
      { id: '2', tags: ['conflict'] },
      { id: '3', tags: ['architecture', 'conflict'] },
      { id: '4', tags: [] },
      { id: '5' },
    ]

    expect(filterByTags(entries, []).map((e) => e.id)).toEqual(['1', '2', '3', '4', '5'])
    expect(filterByTags(entries, ['   ']).map((e) => e.id)).toEqual(['1', '2', '3', '4', '5'])
    expect(filterByTags(entries, ['star']).map((e) => e.id)).toEqual(['1'])
    expect(filterByTags(entries, ['STAR', 'conflict']).map((e) => e.id)).toEqual(['1', '2', '3'])
    expect(filterByTags(entries, ['nonexistent'])).toEqual([])
  })
})
