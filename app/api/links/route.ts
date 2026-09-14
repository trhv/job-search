import { NextResponse } from 'next/server'
import { createEntry, listEntries } from '@/lib/links/service'
import type { LinkEntryInput } from '@/lib/links/types'

export async function GET() {
  const entries = await listEntries()
  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  const input = (await request.json()) as LinkEntryInput
  const entry = await createEntry(input)
  return NextResponse.json(entry, { status: 201 })
}
