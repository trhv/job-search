import { NextResponse } from 'next/server'
import { createEntry, listEntries } from '@/lib/behavioral-qa/service'
import type { BehavioralEntryInput } from '@/lib/behavioral-qa/types'

export async function GET() {
  const entries = await listEntries()
  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  const input = (await request.json()) as BehavioralEntryInput
  const entry = await createEntry(input)
  return NextResponse.json(entry, { status: 201 })
}
