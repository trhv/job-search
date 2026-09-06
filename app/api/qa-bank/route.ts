import { NextResponse } from 'next/server'
import { createEntry, listEntries } from '@/lib/qa-bank/service'
import type { QAEntryInput } from '@/lib/qa-bank/types'

export async function GET() {
  const entries = await listEntries()
  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  const input = (await request.json()) as QAEntryInput
  const entry = await createEntry(input)
  return NextResponse.json(entry, { status: 201 })
}
