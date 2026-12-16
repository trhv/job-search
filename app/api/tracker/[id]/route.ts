import { NextResponse } from 'next/server'
import { deleteEntry, getEntry, updateEntry } from '@/lib/tracker/service'
import { deleteConversationsByTrackerEntry } from '@/lib/tracker/conversations/service'
import type { TrackerEntryInput } from '@/lib/tracker/types'

type Params = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params
  const entry = await getEntry(id)
  if (!entry) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(entry)
}

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params
  const input = (await request.json()) as Partial<TrackerEntryInput>
  const entry = await updateEntry(id, input)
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
  await deleteConversationsByTrackerEntry(id)
  return new NextResponse(null, { status: 204 })
}
