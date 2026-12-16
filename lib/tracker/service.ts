import { randomUUID } from 'crypto'
import { readAll, writeAll } from './storage'
import type { TrackerEntry, TrackerEntryInput } from './types'

function sortEntries(entries: TrackerEntry[]): TrackerEntry[] {
  return [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function listEntries(filePath?: string): Promise<TrackerEntry[]> {
  return sortEntries(await readAll(filePath))
}

export async function getEntry(id: string, filePath?: string): Promise<TrackerEntry | null> {
  const entries = await readAll(filePath)
  return entries.find((entry) => entry.id === id) ?? null
}

export async function createEntry(
  input: TrackerEntryInput,
  filePath?: string,
): Promise<TrackerEntry> {
  const entries = await readAll(filePath)
  const now = new Date().toISOString()
  const stage = input.currentStage ?? 'Applied'
  const entry: TrackerEntry = {
    ...input,
    currentStage: stage,
    stageHistory: [{ stage, enteredAt: now }],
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
  input: Partial<TrackerEntryInput>,
  filePath?: string,
): Promise<TrackerEntry | null> {
  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return null

  const existing = entries[index]
  const now = new Date().toISOString()
  const stageChanged = input.currentStage && input.currentStage !== existing.currentStage

  const updated: TrackerEntry = {
    ...existing,
    ...input,
    stageHistory: stageChanged
      ? [...existing.stageHistory, { stage: input.currentStage!, enteredAt: now }]
      : existing.stageHistory,
    updatedAt: now,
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
