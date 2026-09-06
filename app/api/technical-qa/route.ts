import { NextResponse } from 'next/server'
import { createEntry, listEntries } from '@/lib/technical-qa/service'
import type { TechnicalEntryInput } from '@/lib/technical-qa/types'

export async function GET() {
  const entries = await listEntries()
  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  const input = (await request.json()) as TechnicalEntryInput
  const entry = await createEntry(input)
  return NextResponse.json(entry, { status: 201 })
}
