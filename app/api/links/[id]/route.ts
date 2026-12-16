import { NextResponse } from 'next/server'
import { deleteEntry, updateEntry } from '@/lib/links/service'
import type { LinkEntryUpdate } from '@/lib/links/types'

type Params = { params: Promise<{ id: string }> }

const MISSING_FIELDS_ERROR = { error: 'At least one of title or tags is required' }
const INVALID_TITLE_ERROR = { error: 'A non-empty title is required' }
const INVALID_TAGS_ERROR = { error: 'Tags must be an array of strings' }

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params
  const deleted = await deleteEntry(id)
  if (!deleted) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return new NextResponse(null, { status: 204 })
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(MISSING_FIELDS_ERROR, { status: 400 })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json(MISSING_FIELDS_ERROR, { status: 400 })
  }

  const { title, tags } = body as { title?: unknown; tags?: unknown }
  const hasTitle = title !== undefined
  const hasTags = tags !== undefined

  if (!hasTitle && !hasTags) {
    return NextResponse.json(MISSING_FIELDS_ERROR, { status: 400 })
  }

  const update: LinkEntryUpdate = {}

  if (hasTitle) {
    if (typeof title !== 'string' || !title.trim()) {
      return NextResponse.json(INVALID_TITLE_ERROR, { status: 400 })
    }
    update.title = title
  }

  if (hasTags) {
    if (!isStringArray(tags)) {
      return NextResponse.json(INVALID_TAGS_ERROR, { status: 400 })
    }
    update.tags = tags
  }

  const updated = await updateEntry(id, update)
  if (!updated) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(updated)
}
