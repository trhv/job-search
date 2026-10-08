import { NextResponse } from 'next/server'
import { deleteEntry, updateEntry } from '@/lib/links/service'

type Params = { params: Promise<{ id: string }> }

const INVALID_TITLE_ERROR = { error: 'A non-empty title is required' }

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
    return NextResponse.json(INVALID_TITLE_ERROR, { status: 400 })
  }

  const title = (body as { title?: unknown } | null)?.title
  if (typeof title !== 'string' || !title.trim()) {
    return NextResponse.json(INVALID_TITLE_ERROR, { status: 400 })
  }

  const updated = await updateEntry(id, { title })
  if (!updated) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(updated)
}
