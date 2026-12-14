export type MarkdownSource = 'workspace' | 'uploaded'

export type MarkdownDoc = {
  id: string
  title: string
  filename?: string
  source: MarkdownSource
  content: string
  sizeBytes: number
  createdAt: string
  updatedAt: string
}

export type MarkdownDocSummary = Omit<MarkdownDoc, 'content'>

export type CreateMarkdownDocInput = {
  title: string
  filename?: string
  content: string
}
