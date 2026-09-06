export type BehavioralEntry = {
  id: string
  question: string
  answer: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export type BehavioralEntryInput = Omit<BehavioralEntry, 'id' | 'createdAt' | 'updatedAt'>
