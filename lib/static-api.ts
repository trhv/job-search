import type { BehavioralEntry } from '@/lib/behavioral-qa/types'
import type { CompanyResearch } from '@/lib/company-research/types'
import type { CvFile } from '@/lib/cv/types'
import type { DashboardSummary } from '@/lib/dashboard/types'
import type { InterviewRound } from '@/lib/interview-prep/types'
import type { LinkEntry } from '@/lib/links/types'
import type { MarkdownDoc, MarkdownDocSummary } from '@/lib/markdown/types'
import type { TechnicalEntry } from '@/lib/technical-qa/types'
import type { TipEntry } from '@/lib/tips/types'
import type { StageConversation } from '@/lib/tracker/conversations/types'
import { STAGES, type Stage, type TrackerEntry } from '@/lib/tracker/types'
import type { WatchlistEntry } from '@/lib/watchlist/types'

export type StaticSnapshot = {
  generatedAt: string
  tracker: TrackerEntry[]
  trackerConversations: StageConversation[]
  interviewPrepRounds: InterviewRound[]
  companyResearch: CompanyResearch[]
  watchlist: WatchlistEntry[]
  behavioralQa: BehavioralEntry[]
  technicalQa: TechnicalEntry[]
  tips: TipEntry[]
  links: LinkEntry[]
  markdownSummaries: MarkdownDocSummary[]
  markdownDocs: Record<string, MarkdownDoc>
  cvFiles: CvFile[]
}

export type StaticApiResult = {
  status: number
  body: unknown
  readOnlyBlocked?: boolean
}

const ACTIVE_STAGES: Stage[] = ['Applied', 'Screen', 'Interview', 'Offer']
const UPCOMING_WINDOW_DAYS = 7
const DIGEST_WINDOW_DAYS = 7
const MS_PER_DAY = 24 * 60 * 60 * 1000

function isWithin(isoString: string, startMs: number, endMs: number): boolean {
  const time = new Date(isoString).getTime()
  return time >= startMs && time <= endMs
}

export function computeDashboardSummary(
  entries: TrackerEntry[],
  rounds: InterviewRound[],
  now: Date = new Date(),
): DashboardSummary {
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

  return {
    stageCounts,
    activeCount,
    upcomingInterviews,
    weeklyDigest: { stageChanges, newInterviewRounds },
  }
}

export function resolveStaticApiRequest(
  rawUrl: string,
  method: string,
  snapshot: StaticSnapshot,
  now: Date = new Date(),
): StaticApiResult | null {
  const url = new URL(rawUrl, 'http://localhost')
  const { pathname, searchParams } = url

  if (!pathname.startsWith('/api/')) {
    return null
  }

  const upperMethod = method.toUpperCase()
  if (upperMethod !== 'GET' && upperMethod !== 'HEAD') {
    if (pathname.startsWith('/api/company-research/')) {
      const companyName = decodeURIComponent(pathname.slice('/api/company-research/'.length))
      const existing =
        snapshot.companyResearch.find((record) => record.companyName === companyName) ?? null
      return { status: 200, body: existing, readOnlyBlocked: true }
    }
    return {
      status: 405,
      body: { error: 'This GitHub Pages site is a read-only snapshot. Run locally to edit data.' },
      readOnlyBlocked: true,
    }
  }

  if (pathname === '/api/dashboard') {
    return {
      status: 200,
      body: computeDashboardSummary(snapshot.tracker, snapshot.interviewPrepRounds, now),
    }
  }

  if (pathname === '/api/tracker') {
    return { status: 200, body: snapshot.tracker }
  }

  if (pathname === '/api/tracker/conversations') {
    if (searchParams.get('counts') === 'true') {
      const counts: Record<string, number> = {}
      for (const conversation of snapshot.trackerConversations) {
        counts[conversation.trackerEntryId] = (counts[conversation.trackerEntryId] ?? 0) + 1
      }
      return { status: 200, body: counts }
    }
    const trackerEntryId = searchParams.get('trackerEntryId')?.trim()
    if (!trackerEntryId) {
      return { status: 400, body: { error: 'trackerEntryId is required' } }
    }
    const conversations = snapshot.trackerConversations.filter(
      (conversation) => conversation.trackerEntryId === trackerEntryId,
    )
    return { status: 200, body: conversations }
  }

  if (pathname.startsWith('/api/tracker/')) {
    const id = decodeURIComponent(pathname.slice('/api/tracker/'.length))
    const entry = snapshot.tracker.find((item) => item.id === id)
    return entry ? { status: 200, body: entry } : { status: 404, body: { error: 'Not found' } }
  }

  if (pathname === '/api/interview-prep/rounds') {
    const trackerEntryId = searchParams.get('trackerEntryId')
    if (!trackerEntryId) {
      return { status: 400, body: { error: 'trackerEntryId is required' } }
    }
    const rounds = snapshot.interviewPrepRounds.filter(
      (round) => round.trackerEntryId === trackerEntryId,
    )
    return { status: 200, body: rounds }
  }

  if (pathname.startsWith('/api/company-research/')) {
    const companyName = decodeURIComponent(pathname.slice('/api/company-research/'.length))
    const research =
      snapshot.companyResearch.find((record) => record.companyName === companyName) ?? null
    return { status: 200, body: research }
  }

  if (pathname === '/api/watchlist') {
    return { status: 200, body: snapshot.watchlist }
  }

  if (pathname === '/api/behavioral-qa') {
    return { status: 200, body: snapshot.behavioralQa }
  }

  if (pathname === '/api/technical-qa') {
    return { status: 200, body: snapshot.technicalQa }
  }

  if (pathname === '/api/tips') {
    return { status: 200, body: snapshot.tips }
  }

  if (pathname === '/api/links') {
    return { status: 200, body: snapshot.links }
  }

  if (pathname === '/api/markdown') {
    return { status: 200, body: snapshot.markdownSummaries }
  }

  if (pathname.startsWith('/api/markdown/')) {
    const id = decodeURIComponent(pathname.slice('/api/markdown/'.length))
    const doc = snapshot.markdownDocs[id]
    return doc ? { status: 200, body: doc } : { status: 404, body: { error: 'Not found' } }
  }

  if (pathname === '/api/cv') {
    return { status: 200, body: snapshot.cvFiles }
  }

  return { status: 404, body: { error: 'Not found' } }
}
