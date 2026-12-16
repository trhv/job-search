import { randomUUID } from 'crypto'
import { readAll, writeAll } from './storage'
import type {
  StageConversation,
  StageConversationInput,
  StageConversationPatch,
} from './types'

function sortChronologically(conversations: StageConversation[]): StageConversation[] {
  return [...conversations].sort((a, b) => {
    const dateCompare = a.occurredAt.localeCompare(b.occurredAt)
    if (dateCompare !== 0) return dateCompare
    return a.createdAt.localeCompare(b.createdAt)
  })
}

function normalizeOptional(value: string | undefined): string | undefined {
  if (value === undefined) return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

export async function listConversationsByTrackerEntry(
  trackerEntryId: string,
  filePath?: string,
): Promise<StageConversation[]> {
  const conversations = await readAll(filePath)
  return sortChronologically(
    conversations.filter((conversation) => conversation.trackerEntryId === trackerEntryId),
  )
}

export async function getConversationCountsByEntry(
  filePath?: string,
): Promise<Record<string, number>> {
  const conversations = await readAll(filePath)
  const counts: Record<string, number> = {}
  for (const conversation of conversations) {
    counts[conversation.trackerEntryId] = (counts[conversation.trackerEntryId] ?? 0) + 1
  }
  return counts
}

export async function createConversation(
  input: StageConversationInput,
  filePath?: string,
): Promise<StageConversation> {
  const conversations = await readAll(filePath)
  const now = new Date().toISOString()
  const occurredAt = input.occurredAt?.trim() || now.slice(0, 10)
  const participants = normalizeOptional(input.participants)
  const summary = normalizeOptional(input.summary)

  const conversation: StageConversation = {
    id: randomUUID(),
    trackerEntryId: input.trackerEntryId,
    stage: input.stage,
    title: input.title.trim(),
    occurredAt,
    ...(participants !== undefined ? { participants } : {}),
    ...(summary !== undefined ? { summary } : {}),
    content: input.content.trim(),
    createdAt: now,
    updatedAt: now,
  }

  conversations.push(conversation)
  await writeAll(conversations, filePath)
  return conversation
}

export async function updateConversation(
  id: string,
  patch: StageConversationPatch,
  filePath?: string,
): Promise<StageConversation | null> {
  const conversations = await readAll(filePath)
  const index = conversations.findIndex((conversation) => conversation.id === id)
  if (index === -1) return null

  const existing = conversations[index]
  const nextParticipants =
    'participants' in patch ? normalizeOptional(patch.participants) : existing.participants
  const nextSummary = 'summary' in patch ? normalizeOptional(patch.summary) : existing.summary

  const updated: StageConversation = {
    id: existing.id,
    trackerEntryId: existing.trackerEntryId,
    stage: patch.stage ?? existing.stage,
    title: patch.title !== undefined ? patch.title.trim() : existing.title,
    occurredAt:
      patch.occurredAt !== undefined && patch.occurredAt.trim().length > 0
        ? patch.occurredAt.trim()
        : existing.occurredAt,
    ...(nextParticipants !== undefined ? { participants: nextParticipants } : {}),
    ...(nextSummary !== undefined ? { summary: nextSummary } : {}),
    content: patch.content !== undefined ? patch.content.trim() : existing.content,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  }

  conversations[index] = updated
  await writeAll(conversations, filePath)
  return updated
}

export async function deleteConversation(id: string, filePath?: string): Promise<boolean> {
  const conversations = await readAll(filePath)
  const index = conversations.findIndex((conversation) => conversation.id === id)
  if (index === -1) return false

  conversations.splice(index, 1)
  await writeAll(conversations, filePath)
  return true
}

export async function deleteConversationsByTrackerEntry(
  trackerEntryId: string,
  filePath?: string,
): Promise<number> {
  const conversations = await readAll(filePath)
  const remaining = conversations.filter(
    (conversation) => conversation.trackerEntryId !== trackerEntryId,
  )
  const removedCount = conversations.length - remaining.length
  if (removedCount > 0) {
    await writeAll(remaining, filePath)
  }
  return removedCount
}
