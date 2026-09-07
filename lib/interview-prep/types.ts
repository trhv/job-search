export type RoundType = 'Phone Screen' | 'Technical' | 'Behavioral' | 'Onsite' | 'Final' | 'Other'

export const ROUND_TYPES: RoundType[] = [
  'Phone Screen',
  'Technical',
  'Behavioral',
  'Onsite',
  'Final',
  'Other',
]

export type InterviewRound = {
  id: string
  trackerEntryId: string
  roundType: RoundType
  label?: string
  date?: string
  interviewerName?: string
  notes?: string
  retro?: string
  createdAt: string
  updatedAt: string
}

export type InterviewRoundInput = Omit<InterviewRound, 'id' | 'createdAt' | 'updatedAt'>
