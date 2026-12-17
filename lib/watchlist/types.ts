import type {
  CompanySize,
  ReferralSource,
  Stage,
  TrackerEntry,
  WorkMode,
} from '@/lib/tracker/types'

export type WatchlistEntry = {
  id: string
  companyName: string
  websiteUrl?: string
  careersUrl?: string
  logoUrl?: string
  whyInterested?: string
  notes?: string
  tags?: string[]
  createdAt: string
  updatedAt: string
}

// logoUrl is scraped server-side from websiteUrl, never supplied by the client.
export type WatchlistEntryInput = Omit<WatchlistEntry, 'id' | 'logoUrl' | 'createdAt' | 'updatedAt'>

export type PromoteWatchlistInput = {
  roleTitle: string
  companyName?: string
  jobPostingUrl?: string
  currentStage?: Stage
  workMode?: WorkMode
  companySize?: CompanySize
  techStack?: string[]
  referralSource?: ReferralSource
  notes?: string
  removeFromWatchlist?: boolean
}

export type PromoteWatchlistResult = {
  trackerEntry: TrackerEntry
  removedFromWatchlist: boolean
}
