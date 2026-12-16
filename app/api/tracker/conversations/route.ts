import { NextResponse } from 'next/server'
import {
  createConversation,
  getConversationCountsByEntry,
  listConversationsByTrackerEntry,
} from '@/lib/tracker/conversations/service'
import { STAGES, type Stage } from '@/lib/tracker/types'

function isStage(value: unknown): value is Stage {
  return typeof value === 'string' && STAGES.includes(value as Stage)
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  if (searchParams.get('counts') === 'true') {
    const counts = await getConversationCountsByEntry()
    return NextResponse.json(counts)
  }

  const trackerEntryId = searchParams.get('trackerEntryId')?.trim()
  if (!trackerEntryId) {
    return NextResponse.json({ error: 'trackerEntryId is required' }, { status: 400 })
  }

  const conversations = await listConversationsByTrackerEntry(trackerEntryId)
  return NextResponse.json(conversations)
}

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    const parsed = await request.json()
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }
    body = parsed as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { trackerEntryId, stage, title, content, occurredAt, participants, summary } = body

  if (typeof trackerEntryId !== 'string' || trackerEntryId.trim().length === 0) {
    return NextResponse.json({ error: 'trackerEntryId is required' }, { status: 400 })
  }

  if (!isStage(stage)) {
    return NextResponse.json({ error: 'A valid stage is required' }, { status: 400 })
  }

  if (typeof title !== 'string' || title.trim().length === 0) {
    return NextResponse.json({ error: 'A title is required' }, { status: 400 })
  }

  if (typeof content !== 'string' || content.trim().length === 0) {
    return NextResponse.json({ error: 'Transcript or conversation notes are required' }, { status: 400 })
  }

  if (occurredAt !== undefined && typeof occurredAt !== 'string') {
    return NextResponse.json({ error: 'occurredAt must be a string' }, { status: 400 })
  }

  if (participants !== undefined && typeof participants !== 'string') {
    return NextResponse.json({ error: 'participants must be a string' }, { status: 400 })
  }

  if (summary !== undefined && typeof summary !== 'string') {
    return NextResponse.json({ error: 'summary must be a string' }, { status: 400 })
  }

  const conversation = await createConversation({
    trackerEntryId: trackerEntryId.trim(),
    stage,
    title: title.trim(),
    content: content.trim(),
    occurredAt: occurredAt?.trim() || undefined,
    participants: participants?.trim() || undefined,
    summary: summary?.trim() || undefined,
  })

  return NextResponse.json(conversation, { status: 201 })
}
