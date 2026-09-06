export type Stage = 'Applied' | 'Screen' | 'Interview' | 'Offer' | 'Rejected' | 'Ghosted'

export type WorkMode = 'remote' | 'hybrid' | 'onsite'

export type CompanySize = 'startup' | 'small' | 'mid' | 'large' | 'enterprise'

export type ReferralSource =
  | 'referral'
  | 'linkedin'
  | 'company-site'
  | 'recruiter-outreach'
  | 'job-board'
  | 'other'

export type StageEvent = {
  stage: Stage
  enteredAt: string
}

export const STAGES: Stage[] = ['Applied', 'Screen', 'Interview', 'Offer', 'Rejected', 'Ghosted']

export type TrackerEntry = {
  id: string
  companyName: string
  roleTitle: string
  jobPostingUrl?: string
  currentStage: Stage
  stageHistory: StageEvent[]
  workMode?: WorkMode
  companySize?: CompanySize
  techStack: string[]
  referralSource?: ReferralSource
  notes?: string
  createdAt: string
  updatedAt: string
}

export type TrackerEntryInput = Omit<
  TrackerEntry,
  'id' | 'currentStage' | 'stageHistory' | 'createdAt' | 'updatedAt'
> & {
  currentStage?: Stage
}
