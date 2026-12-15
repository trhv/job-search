import { NextResponse } from 'next/server'
import { createEntry, listEntries } from '@/lib/watchlist/service'
import type { WatchlistEntryInput } from '@/lib/watchlist/types'

export async function GET() {
  const entries = await listEntries()
  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  const input = (await request.json()) as WatchlistEntryInput & { tags?: unknown }
  if (input.tags !== undefined && (!Array.isArray(input.tags) || !input.tags.every((t) => typeof t === 'string'))) {
    return NextResponse.json({ error: 'tags must be an array of strings' }, { status: 400 })
  }
  const entry = await createEntry(input as WatchlistEntryInput)
  return NextResponse.json(entry, { status: 201 })
}
