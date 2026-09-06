export type QAEntry = {
  id: string
  question: string
  answer: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export type QAEntryInput = Omit<QAEntry, 'id' | 'createdAt' | 'updatedAt'>
