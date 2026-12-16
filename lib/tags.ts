export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase()
}

export function collectTags<T extends { tags?: string[] }>(entries: T[]): string[] {
  const tags = new Set<string>()
  for (const entry of entries) {
    for (const raw of entry.tags ?? []) {
      const normalized = normalizeTag(raw)
      if (normalized) tags.add(normalized)
    }
  }
  return Array.from(tags).sort()
}

export function toggleTag(selectedTags: string[], tag: string): string[] {
  const normalized = normalizeTag(tag)
  if (!normalized) return selectedTags
  return selectedTags.includes(normalized)
    ? selectedTags.filter((t) => t !== normalized)
    : [...selectedTags, normalized]
}

export function isTagSelected(selectedTags: string[], tag: string): boolean {
  const normalized = normalizeTag(tag)
  return normalized !== '' && selectedTags.includes(normalized)
}

export function filterByTags<T extends { tags?: string[] }>(entries: T[], selectedTags: string[]): T[] {
  const selected = new Set(selectedTags.map(normalizeTag).filter(Boolean))
  if (selected.size === 0) return entries
  return entries.filter(
    (entry) => entry.tags?.some((tag) => selected.has(normalizeTag(tag))) ?? false,
  )
}
