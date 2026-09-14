import { NextResponse } from 'next/server'
import { refetchEntry } from '@/lib/links/service'

type Params = { params: Promise<{ id: string }> }

export async function POST(_request: Request, { params }: Params) {
  const { id } = await params
  const entry = await refetchEntry(id)
  if (!entry) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(entry)
}
