export type TipEntry = {
  id: string
  title: string
  content: string
  category?: string
  createdAt: string
  updatedAt: string
}

export type TipEntryInput = Omit<TipEntry, 'id' | 'createdAt' | 'updatedAt'>
