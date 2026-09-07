import { randomUUID } from 'crypto'
import { readAll, writeAll } from './storage'
import type { InterviewRound, InterviewRoundInput } from './types'

function sortRounds(rounds: InterviewRound[]): InterviewRound[] {
  return [...rounds].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export async function listRoundsByTrackerEntry(
  trackerEntryId: string,
  filePath?: string,
): Promise<InterviewRound[]> {
  const rounds = await readAll(filePath)
  return sortRounds(rounds.filter((round) => round.trackerEntryId === trackerEntryId))
}

export async function createRound(
  input: InterviewRoundInput,
  filePath?: string,
): Promise<InterviewRound> {
  const rounds = await readAll(filePath)
  const now = new Date().toISOString()
  const round: InterviewRound = {
    ...input,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  }
  rounds.push(round)
  await writeAll(rounds, filePath)
  return round
}

export async function updateRound(
  id: string,
  input: Partial<InterviewRoundInput>,
  filePath?: string,
): Promise<InterviewRound | null> {
  const rounds = await readAll(filePath)
  const index = rounds.findIndex((round) => round.id === id)
  if (index === -1) return null

  const existing = rounds[index]
  const updated: InterviewRound = {
    ...existing,
    ...input,
    updatedAt: new Date().toISOString(),
  }
  rounds[index] = updated
  await writeAll(rounds, filePath)
  return updated
}

export async function deleteRound(id: string, filePath?: string): Promise<boolean> {
  const rounds = await readAll(filePath)
  const index = rounds.findIndex((round) => round.id === id)
  if (index === -1) return false

  rounds.splice(index, 1)
  await writeAll(rounds, filePath)
  return true
}
