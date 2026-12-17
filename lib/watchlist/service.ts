import { randomUUID } from 'crypto'
import { createEntry as createTrackerEntry } from '@/lib/tracker/service'
import type { TrackerEntryInput } from '@/lib/tracker/types'
import { fetchLogo } from './logo'
import { buildTrackerDraftFromWatchlist } from './promote'
import { readAll, writeAll } from './storage'
import { filterByTags, normalizeTags } from './tags'
import type {
  PromoteWatchlistInput,
  PromoteWatchlistResult,
  WatchlistEntry,
  WatchlistEntryInput,
} from './types'

export { buildTrackerDraftFromWatchlist, filterByTags, normalizeTags }

const LOGO_FETCH_CONCURRENCY = 5

async function logoFor(websiteUrl: string | undefined): Promise<string | undefined> {
  if (!websiteUrl?.trim()) return undefined
  return (await fetchLogo(websiteUrl.trim())) ?? undefined
}

// logoUrl is server-owned; drop it if a client sends one back (e.g. the edit form echoing the entry).
function withoutLogo<T extends object>(input: T): Omit<T, 'logoUrl'> {
  const rest = { ...input } as T & { logoUrl?: unknown }
  delete rest.logoUrl
  return rest
}

// The stored array order is the user's chosen display order.
export async function listEntries(filePath?: string): Promise<WatchlistEntry[]> {
  return readAll(filePath)
}

export async function createEntry(
  input: WatchlistEntryInput,
  filePath?: string,
): Promise<WatchlistEntry> {
  const fields = withoutLogo(input)
  const logoUrl = await logoFor(fields.websiteUrl)
  const entries = await readAll(filePath)
  const now = new Date().toISOString()
  const entry: WatchlistEntry = {
    ...fields,
    tags: normalizeTags(fields.tags),
    logoUrl,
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
  input: Partial<WatchlistEntryInput>,
  filePath?: string,
): Promise<WatchlistEntry | null> {
  const fields = withoutLogo(input)
  const existing = (await readAll(filePath)).find((entry) => entry.id === id)
  if (!existing) return null

  // Re-scrape only when the website changed, or when there's still no logo to show.
  const websiteUrl = fields.websiteUrl ?? existing.websiteUrl
  const websiteChanged = (websiteUrl ?? '') !== (existing.websiteUrl ?? '')
  const logoUrl =
    websiteChanged || !existing.logoUrl ? await logoFor(websiteUrl) : existing.logoUrl

  // Re-read after the (slow) fetch so writes made meanwhile aren't overwritten.
  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return null

  const updated: WatchlistEntry = {
    ...entries[index],
    ...fields,
    ...('tags' in fields ? { tags: normalizeTags(fields.tags) } : {}),
    logoUrl,
    updatedAt: new Date().toISOString(),
  }
  entries[index] = updated
  await writeAll(entries, filePath)
  return updated
}

/** Scrapes logos for entries that have a website but no logo yet. Returns how many were filled. */
export async function fillMissingLogos(filePath?: string): Promise<number> {
  const missing = (await readAll(filePath)).filter(
    (entry) => !entry.logoUrl && entry.websiteUrl?.trim(),
  )

  const found = new Map<string, string>()
  for (let i = 0; i < missing.length; i += LOGO_FETCH_CONCURRENCY) {
    const batch = missing.slice(i, i + LOGO_FETCH_CONCURRENCY)
    const logos = await Promise.all(batch.map((entry) => logoFor(entry.websiteUrl)))
    batch.forEach((entry, j) => {
      const logoUrl = logos[j]
      if (logoUrl) found.set(entry.id, logoUrl)
    })
  }
  if (found.size === 0) return 0

  // Re-read so edits made during the scrape survive; only touch entries still missing a logo.
  const entries = await readAll(filePath)
  let filled = 0
  for (const entry of entries) {
    const logoUrl = found.get(entry.id)
    if (logoUrl && !entry.logoUrl) {
      entry.logoUrl = logoUrl
      filled++
    }
  }
  await writeAll(entries, filePath)
  return filled
}

/**
 * Rewrites the list in the given order. `ids` must be exactly the stored ids (no missing,
 * extra, or duplicate ids) — otherwise nothing is written and null is returned, so a stale
 * client can't silently drop entries.
 */
export async function reorderEntries(
  ids: string[],
  filePath?: string,
): Promise<WatchlistEntry[] | null> {
  const entries = await readAll(filePath)
  const byId = new Map(entries.map((entry) => [entry.id, entry]))
  if (ids.length !== entries.length || new Set(ids).size !== ids.length) return null
  if (!ids.every((id) => byId.has(id))) return null

  const reordered = ids.map((id) => byId.get(id)!)
  await writeAll(reordered, filePath)
  return reordered
}

export async function deleteEntry(id: string, filePath?: string): Promise<boolean> {
  const entries = await readAll(filePath)
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return false

  entries.splice(index, 1)
  await writeAll(entries, filePath)
  return true
}

export type PromoteEntryOptions = {
  watchlistFilePath?: string
  trackerFilePath?: string
}

/**
 * Promotes a watchlisted company into an active Application Tracker entry.
 * Creates the tracker entry first so data is never lost, then removes the
 * watchlist entry when `removeFromWatchlist` is true (the default).
 */
export async function promoteEntry(
  id: string,
  input: PromoteWatchlistInput,
  options: PromoteEntryOptions = {},
): Promise<PromoteWatchlistResult | null> {
  const entries = await readAll(options.watchlistFilePath)
  const watchlistEntry = entries.find((entry) => entry.id === id)
  if (!watchlistEntry) return null

  const defaults = buildTrackerDraftFromWatchlist(watchlistEntry)
  const trackerInput: TrackerEntryInput = {
    companyName: input.companyName?.trim() || defaults.companyName,
    roleTitle: input.roleTitle.trim(),
    jobPostingUrl:
      input.jobPostingUrl !== undefined
        ? input.jobPostingUrl.trim() || undefined
        : defaults.jobPostingUrl,
    currentStage: input.currentStage ?? 'Applied',
    workMode: input.workMode || undefined,
    companySize:
      input.companySize !== undefined ? input.companySize || undefined : defaults.companySize,
    techStack: (input.techStack ?? []).map((tech) => tech.trim()).filter(Boolean),
    referralSource: input.referralSource || undefined,
    notes: input.notes !== undefined ? input.notes.trim() || undefined : defaults.notes,
  }

  const trackerEntry = await createTrackerEntry(trackerInput, options.trackerFilePath)

  const shouldRemove = input.removeFromWatchlist ?? true
  const removedFromWatchlist = shouldRemove
    ? await deleteEntry(id, options.watchlistFilePath)
    : false

  return { trackerEntry, removedFromWatchlist }
}
