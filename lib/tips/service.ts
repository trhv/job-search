import { randomUUID } from 'crypto'
import { readAll, writeAll } from './storage'
import type { TipEntry, TipEntryInput } from './types'

function sortEntries(entries: TipEntry[]): TipEntry[] {
  return [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function listEntries(filePath?: string): Promise<TipEntry[]> {
  return sortEntries(await readAll(filePath))
}

export async function getEntry(id: string, filePath?: string): Promise<TipEntry | null> {
  const entries = await readAll(filePath)
  return entries.find((entry) => entry.id === id) ?? null
}

export async function createEntry(input: TipEntryInput, filePath?: string): Promise<TipEntry> {
  const entries = await readAll(filePath)
  const now = new Date().toISOString()
  const entry: TipEntry = {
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
  input: Partial<TipEntryInput>,
  filePath?: string,
): Promise<TipEntry | null> {
  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return null

  const updated: TipEntry = {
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
