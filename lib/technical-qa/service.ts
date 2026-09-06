import { randomUUID } from 'crypto'
import { readAll, writeAll } from './storage'
import type { TechnicalEntry, TechnicalEntryInput } from './types'

function sortEntries(entries: TechnicalEntry[]): TechnicalEntry[] {
  return [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function listEntries(filePath?: string): Promise<TechnicalEntry[]> {
  return sortEntries(await readAll(filePath))
}

export async function createEntry(input: TechnicalEntryInput, filePath?: string): Promise<TechnicalEntry> {
  const entries = await readAll(filePath)
  const now = new Date().toISOString()
  const entry: TechnicalEntry = {
    ...input,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  }
  entries.push(entry)
  await writeAll(entries, filePath)
  return entry
}

export async function updateEntry(
  id: string,
  input: Partial<TechnicalEntryInput>,
  filePath?: string,
): Promise<TechnicalEntry | null> {
  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return null

  const existing = entries[index]
  const updated: TechnicalEntry = {
    ...existing,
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
