export type Priority = 'high' | 'medium' | 'low'

export type WatchlistEntry = {
  id: string
  companyName: string
  websiteUrl?: string
  careersUrl?: string
  logoUrl?: string
  priority: Priority
  whyInterested?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

// logoUrl is scraped server-side from websiteUrl, never supplied by the client.
export type WatchlistEntryInput = Omit<WatchlistEntry, 'id' | 'logoUrl' | 'createdAt' | 'updatedAt'>
