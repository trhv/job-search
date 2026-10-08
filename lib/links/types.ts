export type LinkEntry = {
  id: string
  url: string
  title?: string
  titleIsCustom?: boolean
  description?: string
  imageUrl?: string
  fetchFailed?: boolean
  createdAt: string
  updatedAt: string
}

export type LinkEntryInput = {
  url: string
  title?: string
}
