import { randomUUID } from 'crypto'
import { fetchMetadata } from './metadata'
import { readAll, writeAll } from './storage'
import { filterByTags, normalizeTags } from './tags'
import type { LinkEntry, LinkEntryInput, LinkEntryUpdate } from './types'

export { filterByTags, normalizeTags }

export async function listEntries(filePath?: string): Promise<LinkEntry[]> {
  const entries = await readAll(filePath)
  return [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function createEntry(input: LinkEntryInput, filePath?: string): Promise<LinkEntry> {
  const now = new Date().toISOString()
  const customTitle = input.title?.trim() || undefined
  const metadata = await fetchMetadata(input.url)
  const entries = await readAll(filePath)

  const entry: LinkEntry = {
    id: randomUUID(),
    url: input.url,
    title: customTitle ?? metadata?.title,
    titleIsCustom: customTitle ? true : undefined,
    description: metadata?.description,
    imageUrl: metadata?.imageUrl,
    fetchFailed: metadata === null,
    tags: normalizeTags(input.tags),
    createdAt: now,
    updatedAt: now,
  }

  entries.push(entry)
  await writeAll(entries, filePath)
  return entry
}

export async function deleteEntry(id: string, filePath?: string): Promise<boolean> {
  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return false

  entries.splice(index, 1)
  await writeAll(entries, filePath)
  return true
}

export async function refetchEntry(id: string, filePath?: string): Promise<LinkEntry | null> {
  const existing = await readAll(filePath)
  const found = existing.find((entry) => entry.id === id)
  if (!found) return null

  const metadata = await fetchMetadata(found.url)

  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return null

  const updated: LinkEntry = {
    ...entries[index],
    title: found.titleIsCustom ? found.title : metadata?.title,
    description: metadata?.description,
    imageUrl: metadata?.imageUrl,
    fetchFailed: metadata === null,
    updatedAt: new Date().toISOString(),
  }
  entries[index] = updated
  await writeAll(entries, filePath)
  return updated
}

export async function updateEntry(
  id: string,
  input: LinkEntryUpdate,
  filePath?: string,
): Promise<LinkEntry | null> {
  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return null

  const updated: LinkEntry = {
    ...entries[index],
    ...(input.title !== undefined
      ? { title: input.title.trim(), titleIsCustom: true }
      : {}),
    ...(input.tags !== undefined ? { tags: normalizeTags(input.tags) } : {}),
    updatedAt: new Date().toISOString(),
  }
  entries[index] = updated
  await writeAll(entries, filePath)
  return updated
}
