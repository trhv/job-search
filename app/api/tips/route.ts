import { NextResponse } from 'next/server'
import { createEntry, listEntries } from '@/lib/tips/service'
import type { TipEntryInput } from '@/lib/tips/types'

const INVALID_TIP_ERROR = { error: 'A title and content are required' }

function normalizeCategory(category: unknown): string | undefined {
  if (typeof category !== 'string') return undefined
  const trimmed = category.trim()
  return trimmed || undefined
}

function parseTipInput(body: unknown): TipEntryInput | null {
  const input = body as Partial<TipEntryInput> | null | undefined
  const title = typeof input?.title === 'string' ? input.title.trim() : ''
  const content = typeof input?.content === 'string' ? input.content.trim() : ''
  if (!title || !content) return null
  if (input?.category !== undefined && typeof input.category !== 'string') return null

  return { title, content, category: normalizeCategory(input?.category) }
}

export async function GET() {
  const entries = await listEntries()
  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(INVALID_TIP_ERROR, { status: 400 })
  }

  const input = parseTipInput(body)
  if (!input) {
    return NextResponse.json(INVALID_TIP_ERROR, { status: 400 })
  }

  const entry = await createEntry(input)
  return NextResponse.json(entry, { status: 201 })
}
