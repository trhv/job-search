import { NextResponse } from 'next/server'
import { deleteEntry, updateEntry } from '@/lib/qa-bank/service'
import type { QAEntryInput } from '@/lib/qa-bank/types'

type Params = { params: Promise<{ id: string }> }

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params
  const input = (await request.json()) as Partial<QAEntryInput>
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
  return new NextResponse(null, { status: 204 })
}
