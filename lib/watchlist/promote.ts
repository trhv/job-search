import type { CompanySize, TrackerEntryInput } from '@/lib/tracker/types'
import type { WatchlistEntry } from './types'

const COMPANY_SIZES = new Set<CompanySize>(['startup', 'small', 'mid', 'large', 'enterprise'])

export type TrackerDraftFromWatchlist = Pick<
  TrackerEntryInput,
  'companyName' | 'jobPostingUrl' | 'companySize' | 'notes'
>

function inferCompanySize(tags?: string[]): CompanySize | undefined {
  if (!tags) return undefined
  for (const raw of tags) {
    const normalized = raw.trim().toLowerCase()
    if (COMPANY_SIZES.has(normalized as CompanySize)) {
      return normalized as CompanySize
    }
  }
  return undefined
}

function combineNotes(whyInterested?: string, notes?: string): string | undefined {
  const parts: string[] = []
  const trimmedWhy = whyInterested?.trim()
  const trimmedNotes = notes?.trim()
  if (trimmedWhy) parts.push(`Why interested: ${trimmedWhy}`)
  if (trimmedNotes) parts.push(trimmedNotes)
  return parts.length > 0 ? parts.join('\n\n') : undefined
}

/**
 * Maps a watchlist company into sensible default fields for a new Tracker application.
 */
export function buildTrackerDraftFromWatchlist(entry: WatchlistEntry): TrackerDraftFromWatchlist {
  const jobPostingUrl = entry.careersUrl?.trim() || entry.websiteUrl?.trim() || undefined
  return {
    companyName: entry.companyName,
    jobPostingUrl,
    companySize: inferCompanySize(entry.tags),
    notes: combineNotes(entry.whyInterested, entry.notes),
  }
}
