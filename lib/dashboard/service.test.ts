import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { getDashboardSummary } from './service'
import { writeAll as writeTrackerEntries } from '@/lib/tracker/storage'
import { writeAll as writeInterviewRounds } from '@/lib/interview-prep/storage'
import { writeAll as writeBehavioralEntries } from '@/lib/behavioral-qa/storage'
import { writeAll as writeTechnicalEntries } from '@/lib/technical-qa/storage'
import type { TrackerEntry } from '@/lib/tracker/types'
import type { InterviewRound } from '@/lib/interview-prep/types'
import type { BehavioralEntry } from '@/lib/behavioral-qa/types'
import type { TechnicalEntry } from '@/lib/technical-qa/types'

const NOW = new Date('2026-09-07T12:00:00.000Z')

function isoDaysFromNow(days: number): string {
  return new Date(NOW.getTime() + days * 24 * 60 * 60 * 1000).toISOString()
}

describe('dashboard service', () => {
  let dir: string
  let trackerFilePath: string
  let interviewPrepFilePath: string
  let behavioralFilePath: string
  let technicalFilePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'dashboard-service-'))
    trackerFilePath = path.join(dir, 'tracker.json')
    interviewPrepFilePath = path.join(dir, 'interview-prep-rounds.json')
    behavioralFilePath = path.join(dir, 'behavioral-qa.json')
    technicalFilePath = path.join(dir, 'technical-qa.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  const filePaths = () => ({
    trackerFilePath,
    interviewPrepFilePath,
    behavioralFilePath,
    technicalFilePath,
  })

  it('counts entries per stage and sums the active (non-terminal) stages', async () => {
    const entries: TrackerEntry[] = [
      { id: '1', companyName: 'A', roleTitle: 'X', currentStage: 'Applied', stageHistory: [], techStack: [], createdAt: isoDaysFromNow(0), updatedAt: isoDaysFromNow(0) },
      { id: '2', companyName: 'B', roleTitle: 'X', currentStage: 'Screen', stageHistory: [], techStack: [], createdAt: isoDaysFromNow(0), updatedAt: isoDaysFromNow(0) },
      { id: '3', companyName: 'C', roleTitle: 'X', currentStage: 'Interview', stageHistory: [], techStack: [], createdAt: isoDaysFromNow(0), updatedAt: isoDaysFromNow(0) },
      { id: '4', companyName: 'D', roleTitle: 'X', currentStage: 'Offer', stageHistory: [], techStack: [], createdAt: isoDaysFromNow(0), updatedAt: isoDaysFromNow(0) },
      { id: '5', companyName: 'E', roleTitle: 'X', currentStage: 'Rejected', stageHistory: [], techStack: [], createdAt: isoDaysFromNow(0), updatedAt: isoDaysFromNow(0) },
      { id: '6', companyName: 'F', roleTitle: 'X', currentStage: 'Ghosted', stageHistory: [], techStack: [], createdAt: isoDaysFromNow(0), updatedAt: isoDaysFromNow(0) },
    ]
    await writeTrackerEntries(entries, trackerFilePath)

    const summary = await getDashboardSummary(filePaths(), NOW)

    expect(summary.stageCounts).toEqual({
      Applied: 1,
      Screen: 1,
      Interview: 1,
      Offer: 1,
      Rejected: 1,
      Ghosted: 1,
    })
    expect(summary.activeCount).toBe(4)
  })

  it('includes interview rounds dated within the next 7 days, joined with company name', async () => {
    const entries: TrackerEntry[] = [
      { id: 'e1', companyName: 'Acme', roleTitle: 'Backend Engineer', currentStage: 'Interview', stageHistory: [], techStack: [], createdAt: isoDaysFromNow(-10), updatedAt: isoDaysFromNow(-10) },
    ]
    await writeTrackerEntries(entries, trackerFilePath)

    const rounds: InterviewRound[] = [
      { id: 'r-today', trackerEntryId: 'e1', roundType: 'Phone Screen', date: isoDaysFromNow(0), createdAt: isoDaysFromNow(-1), updatedAt: isoDaysFromNow(-1) },
      { id: 'r-boundary', trackerEntryId: 'e1', roundType: 'Technical', date: isoDaysFromNow(7), createdAt: isoDaysFromNow(-1), updatedAt: isoDaysFromNow(-1) },
      { id: 'r-past', trackerEntryId: 'e1', roundType: 'Onsite', date: isoDaysFromNow(-1), createdAt: isoDaysFromNow(-1), updatedAt: isoDaysFromNow(-1) },
      { id: 'r-too-far', trackerEntryId: 'e1', roundType: 'Final', date: isoDaysFromNow(8), createdAt: isoDaysFromNow(-1), updatedAt: isoDaysFromNow(-1) },
      { id: 'r-no-date', trackerEntryId: 'e1', roundType: 'Other', createdAt: isoDaysFromNow(-1), updatedAt: isoDaysFromNow(-1) },
    ]
    await writeInterviewRounds(rounds, interviewPrepFilePath)

    const summary = await getDashboardSummary(filePaths(), NOW)

    expect(summary.upcomingInterviews.map((i) => i.id)).toEqual(['r-today', 'r-boundary'])
    expect(summary.upcomingInterviews[0].companyName).toBe('Acme')
    expect(summary.upcomingInterviews[0].roleTitle).toBe('Backend Engineer')
  })

  it('sorts upcoming interviews by date ascending', async () => {
    await writeTrackerEntries(
      [{ id: 'e1', companyName: 'Acme', roleTitle: 'X', currentStage: 'Interview', stageHistory: [], techStack: [], createdAt: isoDaysFromNow(-10), updatedAt: isoDaysFromNow(-10) }],
      trackerFilePath,
    )
    await writeInterviewRounds(
      [
        { id: 'r-later', trackerEntryId: 'e1', roundType: 'Final', date: isoDaysFromNow(5), createdAt: isoDaysFromNow(-1), updatedAt: isoDaysFromNow(-1) },
        { id: 'r-sooner', trackerEntryId: 'e1', roundType: 'Phone Screen', date: isoDaysFromNow(1), createdAt: isoDaysFromNow(-1), updatedAt: isoDaysFromNow(-1) },
      ],
      interviewPrepFilePath,
    )

    const summary = await getDashboardSummary(filePaths(), NOW)

    expect(summary.upcomingInterviews.map((i) => i.id)).toEqual(['r-sooner', 'r-later'])
  })

  it('includes stage changes from the past 7 days in the weekly digest, newest first', async () => {
    const entries: TrackerEntry[] = [
      {
        id: 'e1',
        companyName: 'Acme',
        roleTitle: 'X',
        currentStage: 'Screen',
        stageHistory: [
          { stage: 'Applied', enteredAt: isoDaysFromNow(-20) },
          { stage: 'Screen', enteredAt: isoDaysFromNow(-2) },
          { stage: 'Interview', enteredAt: isoDaysFromNow(-6.9) },
        ],
        techStack: [],
        createdAt: isoDaysFromNow(-20),
        updatedAt: isoDaysFromNow(-2),
      },
    ]
    await writeTrackerEntries(entries, trackerFilePath)

    const summary = await getDashboardSummary(filePaths(), NOW)

    expect(summary.weeklyDigest.stageChanges.map((c) => c.stage)).toEqual(['Screen', 'Interview'])
  })

  it('includes interview rounds and QA entries created in the past 7 days in the weekly digest', async () => {
    await writeTrackerEntries(
      [{ id: 'e1', companyName: 'Acme', roleTitle: 'X', currentStage: 'Interview', stageHistory: [], techStack: [], createdAt: isoDaysFromNow(-20), updatedAt: isoDaysFromNow(-20) }],
      trackerFilePath,
    )
    await writeInterviewRounds(
      [
        { id: 'r-new', trackerEntryId: 'e1', roundType: 'Phone Screen', createdAt: isoDaysFromNow(-3), updatedAt: isoDaysFromNow(-3) },
        { id: 'r-old', trackerEntryId: 'e1', roundType: 'Technical', createdAt: isoDaysFromNow(-10), updatedAt: isoDaysFromNow(-10) },
      ],
      interviewPrepFilePath,
    )
    const behavioral: BehavioralEntry[] = [
      { id: 'b-new', question: 'Tell me about a conflict', answer: 'A', tags: [], createdAt: isoDaysFromNow(-1), updatedAt: isoDaysFromNow(-1) },
      { id: 'b-old', question: 'Old one', answer: 'A', tags: [], createdAt: isoDaysFromNow(-14), updatedAt: isoDaysFromNow(-14) },
    ]
    await writeBehavioralEntries(behavioral, behavioralFilePath)
    const technical: TechnicalEntry[] = [
      { id: 't-new', question: 'Explain CAP theorem', answer: 'A', tags: [], createdAt: isoDaysFromNow(-4), updatedAt: isoDaysFromNow(-4) },
    ]
    await writeTechnicalEntries(technical, technicalFilePath)

    const summary = await getDashboardSummary(filePaths(), NOW)

    expect(summary.weeklyDigest.newInterviewRounds.map((r) => r.trackerEntryId)).toEqual(['e1'])
    expect(summary.weeklyDigest.newInterviewRounds).toHaveLength(1)
    expect(summary.weeklyDigest.newQaEntries.map((e) => e.id)).toEqual(['b-new', 't-new'])
  })

  it('returns empty collections when there is no data', async () => {
    const summary = await getDashboardSummary(filePaths(), NOW)

    expect(summary.activeCount).toBe(0)
    expect(summary.upcomingInterviews).toEqual([])
    expect(summary.weeklyDigest).toEqual({
      stageChanges: [],
      newInterviewRounds: [],
      newQaEntries: [],
    })
  })
})
