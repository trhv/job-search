export type Priority = 'high' | 'medium' | 'low'

export type WatchlistEntry = {
  id: string
  companyName: string
  websiteUrl?: string
  careersUrl?: string
  priority: Priority
  whyInterested?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export type WatchlistEntryInput = Omit<WatchlistEntry, 'id' | 'createdAt' | 'updatedAt'>
