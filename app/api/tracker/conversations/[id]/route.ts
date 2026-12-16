import { NextResponse } from 'next/server'
import { deleteConversation, updateConversation } from '@/lib/tracker/conversations/service'
import type { StageConversationPatch } from '@/lib/tracker/conversations/types'
import { STAGES, type Stage } from '@/lib/tracker/types'

type Params = { params: Promise<{ id: string }> }

function isStage(value: unknown): value is Stage {
  return typeof value === 'string' && STAGES.includes(value as Stage)
}

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params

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

  const patch: StageConversationPatch = {}

  if ('stage' in body) {
    if (!isStage(body.stage)) {
      return NextResponse.json({ error: 'A valid stage is required' }, { status: 400 })
    }
    patch.stage = body.stage
  }

  if ('title' in body) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      return NextResponse.json({ error: 'title must be a non-empty string' }, { status: 400 })
    }
    patch.title = body.title.trim()
  }

  if ('content' in body) {
    if (typeof body.content !== 'string' || body.content.trim().length === 0) {
      return NextResponse.json({ error: 'content must be a non-empty string' }, { status: 400 })
    }
    patch.content = body.content.trim()
  }

  if ('occurredAt' in body) {
    if (typeof body.occurredAt !== 'string' || body.occurredAt.trim().length === 0) {
      return NextResponse.json({ error: 'occurredAt must be a non-empty string' }, { status: 400 })
    }
    patch.occurredAt = body.occurredAt.trim()
  }

  if ('participants' in body) {
    if (body.participants !== undefined && typeof body.participants !== 'string') {
      return NextResponse.json({ error: 'participants must be a string' }, { status: 400 })
    }
    patch.participants = body.participants
  }

  if ('summary' in body) {
    if (body.summary !== undefined && typeof body.summary !== 'string') {
      return NextResponse.json({ error: 'summary must be a string' }, { status: 400 })
    }
    patch.summary = body.summary
  }

  const updated = await updateConversation(id, patch)
  if (!updated) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json(updated)
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params
  const deleted = await deleteConversation(id)
  if (!deleted) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return new NextResponse(null, { status: 204 })
}
