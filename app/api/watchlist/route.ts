import { NextResponse } from 'next/server'
import { createEntry, listEntries } from '@/lib/watchlist/service'
import type { WatchlistEntryInput } from '@/lib/watchlist/types'

export async function GET() {
  const entries = await listEntries()
  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  const input = (await request.json()) as WatchlistEntryInput
  const entry = await createEntry(input)
  return NextResponse.json(entry, { status: 201 })
}
