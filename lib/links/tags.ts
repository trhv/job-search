import { filterByTags as filterEntriesByTags, normalizeTag } from '@/lib/tags'
import type { LinkEntry } from './types'

export function normalizeTags(tags?: string[]): string[] | undefined {
  if (!tags) return undefined
  const seen = new Set<string>()
  const normalized: string[] = []
  for (const raw of tags) {
    const tag = normalizeTag(raw)
    if (tag && !seen.has(tag)) {
      seen.add(tag)
      normalized.push(tag)
    }
  }
  return normalized.length > 0 ? normalized : undefined
}

export function parseTagsInput(value: string): string[] {
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}

export function filterByTags(entries: LinkEntry[], selectedTags: string[]): LinkEntry[] {
  return filterEntriesByTags(entries, selectedTags)
}
