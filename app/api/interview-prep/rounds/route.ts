import { NextResponse } from 'next/server'
import { createRound, listRoundsByTrackerEntry } from '@/lib/interview-prep/service'
import type { InterviewRoundInput } from '@/lib/interview-prep/types'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const trackerEntryId = searchParams.get('trackerEntryId')
  if (!trackerEntryId) {
    return NextResponse.json({ error: 'trackerEntryId is required' }, { status: 400 })
  }
  const rounds = await listRoundsByTrackerEntry(trackerEntryId)
  return NextResponse.json(rounds)
}

export async function POST(request: Request) {
  const input = (await request.json()) as InterviewRoundInput
  const round = await createRound(input)
  return NextResponse.json(round, { status: 201 })
}
