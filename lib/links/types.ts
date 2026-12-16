export type LinkEntry = {
  id: string
  url: string
  title?: string
  titleIsCustom?: boolean
  description?: string
  imageUrl?: string
  fetchFailed?: boolean
  tags?: string[]
  createdAt: string
  updatedAt: string
}

export type LinkEntryInput = {
  url: string
  title?: string
  tags?: string[]
}

export type LinkEntryUpdate = {
  title?: string
  tags?: string[]
}
