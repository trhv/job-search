import { randomUUID } from 'crypto'
import { readAll, writeAll } from './storage'
import type { Priority, WatchlistEntry, WatchlistEntryInput } from './types'

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

function sortEntries(entries: WatchlistEntry[]): WatchlistEntry[] {
  return [...entries].sort((a, b) => {
    const priorityDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
    if (priorityDiff !== 0) return priorityDiff
    return b.createdAt.localeCompare(a.createdAt)
  })
}

export async function listEntries(filePath?: string): Promise<WatchlistEntry[]> {
  return sortEntries(await readAll(filePath))
}

export async function createEntry(
  input: WatchlistEntryInput,
  filePath?: string,
): Promise<WatchlistEntry> {
  const entries = await readAll(filePath)
  const now = new Date().toISOString()
  const entry: WatchlistEntry = { ...input, id: randomUUID(), createdAt: now, updatedAt: now }
  entries.push(entry)
  await writeAll(entries, filePath)
  return entry
}

export async function updateEntry(
  id: string,
  input: Partial<WatchlistEntryInput>,
  filePath?: string,
): Promise<WatchlistEntry | null> {
  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return null

  const updated: WatchlistEntry = {
    ...entries[index],
    ...input,
    updatedAt: new Date().toISOString(),
  }
  entries[index] = updated
  await writeAll(entries, filePath)
  return updated
}

export async function deleteEntry(id: string, filePath?: string): Promise<boolean> {
  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return false

  entries.splice(index, 1)
  await writeAll(entries, filePath)
  return true
}
