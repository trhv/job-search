import { NextResponse } from 'next/server'
import { deleteEntry, getEntry, updateEntry } from '@/lib/tips/service'
import type { TipEntryInput } from '@/lib/tips/types'

type Params = { params: Promise<{ id: string }> }

const INVALID_TIP_ERROR = { error: 'A title and content are required' }

function parsePartialTipInput(body: unknown): Partial<TipEntryInput> | null {
  if (typeof body !== 'object' || body === null) return null
  const partial = body as Partial<TipEntryInput>
  const update: Partial<TipEntryInput> = {}

  if ('title' in partial) {
    if (typeof partial.title !== 'string' || !partial.title.trim()) return null
    update.title = partial.title.trim()
  }
  if ('content' in partial) {
    if (typeof partial.content !== 'string' || !partial.content.trim()) return null
    update.content = partial.content.trim()
  }
  if ('category' in partial) {
    if (partial.category !== undefined && typeof partial.category !== 'string') return null
    const trimmed = typeof partial.category === 'string' ? partial.category.trim() : undefined
    update.category = trimmed || undefined
  }

  return update
}

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params
  const entry = await getEntry(id)
  if (!entry) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(entry)
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(INVALID_TIP_ERROR, { status: 400 })
  }

  const input = parsePartialTipInput(body)
  if (!input) {
    return NextResponse.json(INVALID_TIP_ERROR, { status: 400 })
  }

  const updated = await updateEntry(id, input)
  if (!updated) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(updated)
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params
  const deleted = await deleteEntry(id)
  if (!deleted) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return new NextResponse(null, { status: 204 })
}
