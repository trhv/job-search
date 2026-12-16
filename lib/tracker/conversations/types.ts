import type { Stage } from '../types'

export type StageConversation = {
  id: string
  trackerEntryId: string
  stage: Stage
  title: string
  occurredAt: string
  participants?: string
  summary?: string
  content: string
  createdAt: string
  updatedAt: string
}

export type StageConversationInput = Omit<
  StageConversation,
  'id' | 'occurredAt' | 'createdAt' | 'updatedAt'
> & {
  occurredAt?: string
}

export type StageConversationPatch = Partial<Omit<StageConversationInput, 'trackerEntryId'>>
