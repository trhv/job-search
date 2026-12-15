import type { WatchlistEntry } from './types'

export function normalizeTags(tags?: string[]): string[] | undefined {
  if (!tags) return undefined
  const seen = new Set<string>()
  const normalized: string[] = []
  for (const raw of tags) {
    const tag = raw.trim().toLowerCase()
    if (tag && !seen.has(tag)) {
      seen.add(tag)
      normalized.push(tag)
    }
  }
  return normalized.length > 0 ? normalized : undefined
}

export function filterByTags(entries: WatchlistEntry[], selectedTags: string[]): WatchlistEntry[] {
  if (selectedTags.length === 0) return entries
  const selected = new Set(selectedTags.map((tag) => tag.trim().toLowerCase()))
  return entries.filter((entry) => entry.tags?.some((tag) => selected.has(tag)) ?? false)
}
