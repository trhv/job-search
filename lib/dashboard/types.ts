import type { Stage } from '@/lib/tracker/types'

export type UpcomingInterview = {
  id: string
  trackerEntryId: string
  companyName: string
  roleTitle: string
  roundType: string
  date: string
}

export type DigestStageChange = {
  trackerEntryId: string
  companyName: string
  stage: Stage
  enteredAt: string
}

export type DigestInterviewRound = {
  trackerEntryId: string
  companyName: string
  roundType: string
  createdAt: string
}

export type DigestQaEntry = {
  id: string
  question: string
  kind: 'behavioral' | 'technical'
  createdAt: string
}

export type WeeklyDigest = {
  stageChanges: DigestStageChange[]
  newInterviewRounds: DigestInterviewRound[]
  newQaEntries: DigestQaEntry[]
}

export type DashboardSummary = {
  stageCounts: Record<Stage, number>
  activeCount: number
  upcomingInterviews: UpcomingInterview[]
  weeklyDigest: WeeklyDigest
}
