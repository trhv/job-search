export type TechnicalEntry = {
  id: string
  question: string
  answer: string
  tags: string[]
  diagramUrl?: string
  createdAt: string
  updatedAt: string
}

export type TechnicalEntryInput = Omit<TechnicalEntry, 'id' | 'createdAt' | 'updatedAt'>
