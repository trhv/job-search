export type LinkEntry = {
  id: string
  url: string
  title?: string
  description?: string
  imageUrl?: string
  fetchFailed?: boolean
  createdAt: string
  updatedAt: string
}

export type LinkEntryInput = {
  url: string
}
