import { NextResponse } from 'next/server'
import { deleteEntry, updateEntry } from '@/lib/watchlist/service'
import type { WatchlistEntryInput } from '@/lib/watchlist/types'

type Params = { params: Promise<{ id: string }> }

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params
  const input = (await request.json()) as Partial<WatchlistEntryInput> & { tags?: unknown }
  if (input.tags !== undefined && (!Array.isArray(input.tags) || !input.tags.every((t) => typeof t === 'string'))) {
    return NextResponse.json({ error: 'tags must be an array of strings' }, { status: 400 })
  }
  const entry = await updateEntry(id, input as Partial<WatchlistEntryInput>)
  if (!entry) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(entry)
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params
  const deleted = await deleteEntry(id)
  if (!deleted) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return new NextResponse(null, { status: 204 })
}
