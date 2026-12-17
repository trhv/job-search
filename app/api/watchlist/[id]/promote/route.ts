import { NextResponse } from 'next/server'
import { STAGES, type CompanySize, type ReferralSource, type Stage, type WorkMode } from '@/lib/tracker/types'
import { promoteEntry } from '@/lib/watchlist/service'
import type { PromoteWatchlistInput } from '@/lib/watchlist/types'

type Params = { params: Promise<{ id: string }> }

const VALID_STAGES = new Set<string>(STAGES)
const VALID_WORK_MODES = new Set<string>(['remote', 'hybrid', 'onsite'])
const VALID_COMPANY_SIZES = new Set<string>(['startup', 'small', 'mid', 'large', 'enterprise'])
const VALID_REFERRAL_SOURCES = new Set<string>([
  'referral',
  'linkedin',
  'company-site',
  'recruiter-outreach',
  'job-board',
  'other',
])

export async function POST(request: Request, { params }: Params) {
  const { id } = await params
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Request body must be an object' }, { status: 400 })
  }

  const raw = body as Record<string, unknown>

  if (typeof raw.roleTitle !== 'string' || !raw.roleTitle.trim()) {
    return NextResponse.json({ error: 'roleTitle is required' }, { status: 400 })
  }
  if (raw.companyName !== undefined && typeof raw.companyName !== 'string') {
    return NextResponse.json({ error: 'companyName must be a string' }, { status: 400 })
  }
  if (raw.jobPostingUrl !== undefined && typeof raw.jobPostingUrl !== 'string') {
    return NextResponse.json({ error: 'jobPostingUrl must be a string' }, { status: 400 })
  }
  if (raw.notes !== undefined && typeof raw.notes !== 'string') {
    return NextResponse.json({ error: 'notes must be a string' }, { status: 400 })
  }
  if (
    raw.currentStage !== undefined &&
    (typeof raw.currentStage !== 'string' || !VALID_STAGES.has(raw.currentStage))
  ) {
    return NextResponse.json({ error: 'Invalid currentStage' }, { status: 400 })
  }
  if (
    raw.workMode !== undefined &&
    (typeof raw.workMode !== 'string' || !VALID_WORK_MODES.has(raw.workMode))
  ) {
    return NextResponse.json({ error: 'Invalid workMode' }, { status: 400 })
  }
  if (
    raw.companySize !== undefined &&
    (typeof raw.companySize !== 'string' || !VALID_COMPANY_SIZES.has(raw.companySize))
  ) {
    return NextResponse.json({ error: 'Invalid companySize' }, { status: 400 })
  }
  if (
    raw.referralSource !== undefined &&
    (typeof raw.referralSource !== 'string' || !VALID_REFERRAL_SOURCES.has(raw.referralSource))
  ) {
    return NextResponse.json({ error: 'Invalid referralSource' }, { status: 400 })
  }
  if (
    raw.techStack !== undefined &&
    (!Array.isArray(raw.techStack) || !raw.techStack.every((t) => typeof t === 'string'))
  ) {
    return NextResponse.json({ error: 'techStack must be an array of strings' }, { status: 400 })
  }
  if (raw.removeFromWatchlist !== undefined && typeof raw.removeFromWatchlist !== 'boolean') {
    return NextResponse.json({ error: 'removeFromWatchlist must be a boolean' }, { status: 400 })
  }

  const input: PromoteWatchlistInput = {
    roleTitle: raw.roleTitle,
    ...(raw.companyName !== undefined ? { companyName: raw.companyName } : {}),
    ...(raw.jobPostingUrl !== undefined ? { jobPostingUrl: raw.jobPostingUrl } : {}),
    ...(raw.currentStage !== undefined ? { currentStage: raw.currentStage as Stage } : {}),
    ...(raw.workMode !== undefined ? { workMode: raw.workMode as WorkMode } : {}),
    ...(raw.companySize !== undefined ? { companySize: raw.companySize as CompanySize } : {}),
    ...(raw.techStack !== undefined ? { techStack: raw.techStack as string[] } : {}),
    ...(raw.referralSource !== undefined
      ? { referralSource: raw.referralSource as ReferralSource }
      : {}),
    ...(raw.notes !== undefined ? { notes: raw.notes } : {}),
    ...(raw.removeFromWatchlist !== undefined
      ? { removeFromWatchlist: raw.removeFromWatchlist }
      : {}),
  }

  const result = await promoteEntry(id, input)
  if (!result) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(result, { status: 201 })
}
