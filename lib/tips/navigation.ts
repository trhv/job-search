import type { TipEntry } from './types'

export type TipEntryNavigation = {
  entry: TipEntry | null
  /** 1-based position in the list, or 0 when not found. */
  position: number
  total: number
  prev: TipEntry | null
  next: TipEntry | null
}

export function getEntryNavigation(entries: TipEntry[], id: string): TipEntryNavigation {
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) {
    return {
      entry: null,
      position: 0,
      total: entries.length,
      prev: null,
      next: null,
    }
  }

  return {
    entry: entries[index],
    position: index + 1,
    total: entries.length,
    prev: index > 0 ? entries[index - 1] : null,
    next: index < entries.length - 1 ? entries[index + 1] : null,
  }
}
