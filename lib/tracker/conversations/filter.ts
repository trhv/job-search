import { STAGES, type Stage } from '../types'
import type { StageConversation } from './types'

export type ConversationFilterOptions = {
  stage?: Stage | 'All'
  query?: string
  order?: 'asc' | 'desc'
}

export function filterConversations(
  conversations: StageConversation[],
  { stage = 'All', query = '', order = 'asc' }: ConversationFilterOptions = {},
): StageConversation[] {
  const normalizedQuery = query.trim().toLowerCase()

  const filtered = conversations.filter((conversation) => {
    if (stage !== 'All' && conversation.stage !== stage) {
      return false
    }
    if (!normalizedQuery) return true

    const searchable = [
      conversation.title,
      conversation.participants ?? '',
      conversation.summary ?? '',
      conversation.content,
    ]
      .join('\n')
      .toLowerCase()

    return searchable.includes(normalizedQuery)
  })

  return [...filtered].sort((a, b) => {
    const dateCompare = a.occurredAt.localeCompare(b.occurredAt)
    const cmp = dateCompare !== 0 ? dateCompare : a.createdAt.localeCompare(b.createdAt)
    return order === 'desc' ? -cmp : cmp
  })
}

export function countConversationsByStage(
  conversations: StageConversation[],
): Record<Stage, number> {
  const counts = Object.fromEntries(STAGES.map((stage) => [stage, 0])) as Record<Stage, number>
  for (const conversation of conversations) {
    counts[conversation.stage] = (counts[conversation.stage] ?? 0) + 1
  }
  return counts
}
