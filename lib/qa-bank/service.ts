import { randomUUID } from 'crypto'
import { readAll, writeAll } from './storage'
import type { QAEntry, QAEntryInput } from './types'

function sortEntries(entries: QAEntry[]): QAEntry[] {
  return [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function listEntries(filePath?: string): Promise<QAEntry[]> {
  return sortEntries(await readAll(filePath))
}

export async function createEntry(input: QAEntryInput, filePath?: string): Promise<QAEntry> {
  const entries = await readAll(filePath)
  const now = new Date().toISOString()
  const entry: QAEntry = {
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
  input: Partial<QAEntryInput>,
  filePath?: string,
): Promise<QAEntry | null> {
  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return null

  const existing = entries[index]
  const updated: QAEntry = {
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
