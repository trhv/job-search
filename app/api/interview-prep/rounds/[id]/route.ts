import { NextResponse } from 'next/server'
import { deleteRound, updateRound } from '@/lib/interview-prep/service'
import type { InterviewRoundInput } from '@/lib/interview-prep/types'

type Params = { params: Promise<{ id: string }> }

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params
  const input = (await request.json()) as Partial<InterviewRoundInput>
  const round = await updateRound(id, input)
  if (!round) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json(round)
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params
  const deleted = await deleteRound(id)
  if (!deleted) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return new NextResponse(null, { status: 204 })
}
