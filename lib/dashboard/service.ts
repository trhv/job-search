import { listEntries as listTrackerEntries } from '@/lib/tracker/service'
import { readAll as readInterviewRounds } from '@/lib/interview-prep/storage'
import { listEntries as listBehavioralEntries } from '@/lib/behavioral-qa/service'
import { listEntries as listTechnicalEntries } from '@/lib/technical-qa/service'
import { STAGES, type Stage } from '@/lib/tracker/types'
import type { DashboardSummary } from './types'

const ACTIVE_STAGES: Stage[] = ['Applied', 'Screen', 'Interview', 'Offer']
const UPCOMING_WINDOW_DAYS = 7
const DIGEST_WINDOW_DAYS = 7
const MS_PER_DAY = 24 * 60 * 60 * 1000

export type DashboardFilePaths = {
  trackerFilePath?: string
  interviewPrepFilePath?: string
  behavioralFilePath?: string
  technicalFilePath?: string
}

function isWithin(isoString: string, startMs: number, endMs: number): boolean {
  const time = new Date(isoString).getTime()
  return time >= startMs && time <= endMs
}

export async function getDashboardSummary(
  filePaths: DashboardFilePaths = {},
  now: Date = new Date(),
): Promise<DashboardSummary> {
  const [entries, rounds, behavioralEntries, technicalEntries] = await Promise.all([
    listTrackerEntries(filePaths.trackerFilePath),
    readInterviewRounds(filePaths.interviewPrepFilePath),
    listBehavioralEntries(filePaths.behavioralFilePath),
    listTechnicalEntries(filePaths.technicalFilePath),
  ])

  const entryById = new Map(entries.map((entry) => [entry.id, entry]))
  const nowMs = now.getTime()

  const stageCounts = Object.fromEntries(STAGES.map((stage) => [stage, 0])) as Record<Stage, number>
  for (const entry of entries) stageCounts[entry.currentStage]++
  const activeCount = ACTIVE_STAGES.reduce((sum, stage) => sum + stageCounts[stage], 0)

  const upcomingEndMs = nowMs + UPCOMING_WINDOW_DAYS * MS_PER_DAY
  const upcomingInterviews = rounds
    .filter((round) => round.date && isWithin(round.date, nowMs, upcomingEndMs))
    .map((round) => {
      const entry = entryById.get(round.trackerEntryId)
      return {
        id: round.id,
        trackerEntryId: round.trackerEntryId,
        companyName: entry?.companyName ?? 'Unknown',
        roleTitle: entry?.roleTitle ?? '',
        roundType: round.roundType,
        date: round.date!,
      }
    })
    .sort((a, b) => a.date.localeCompare(b.date))

  const digestStartMs = nowMs - DIGEST_WINDOW_DAYS * MS_PER_DAY

  const stageChanges = entries
    .flatMap((entry) =>
      entry.stageHistory
        .filter((event) => isWithin(event.enteredAt, digestStartMs, nowMs))
        .map((event) => ({
          trackerEntryId: entry.id,
          companyName: entry.companyName,
          stage: event.stage,
          enteredAt: event.enteredAt,
        })),
    )
    .sort((a, b) => b.enteredAt.localeCompare(a.enteredAt))

  const newInterviewRounds = rounds
    .filter((round) => isWithin(round.createdAt, digestStartMs, nowMs))
    .map((round) => {
      const entry = entryById.get(round.trackerEntryId)
      return {
        trackerEntryId: round.trackerEntryId,
        companyName: entry?.companyName ?? 'Unknown',
        roundType: round.roundType,
        createdAt: round.createdAt,
      }
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const newQaEntries = [
    ...behavioralEntries.map((entry) => ({
      id: entry.id,
      question: entry.question,
      kind: 'behavioral' as const,
      createdAt: entry.createdAt,
    })),
    ...technicalEntries.map((entry) => ({
      id: entry.id,
      question: entry.question,
      kind: 'technical' as const,
      createdAt: entry.createdAt,
    })),
  ]
    .filter((entry) => isWithin(entry.createdAt, digestStartMs, nowMs))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return {
    stageCounts,
    activeCount,
    upcomingInterviews,
    weeklyDigest: { stageChanges, newInterviewRounds, newQaEntries },
  }
}
