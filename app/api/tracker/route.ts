import { NextResponse } from 'next/server'
import { createEntry, listEntries } from '@/lib/tracker/service'
import type { TrackerEntryInput } from '@/lib/tracker/types'

export async function GET() {
  const entries = await listEntries()
  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  const input = (await request.json()) as TrackerEntryInput
  const entry = await createEntry(input)
  return NextResponse.json(entry, { status: 201 })
}
