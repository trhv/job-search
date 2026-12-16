import { NextResponse } from 'next/server'
import { createEntry, listEntries } from '@/lib/links/service'
import type { LinkEntryInput } from '@/lib/links/types'

const INVALID_URL_ERROR = { error: 'A valid http(s) url is required' }
const INVALID_TAGS_ERROR = { error: 'Tags must be an array of strings' }

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function hasValidUrl(input: unknown): input is LinkEntryInput {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false
  const url = (input as Partial<LinkEntryInput>).url
  return typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'))
}

export async function GET() {
  const entries = await listEntries()
  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  let input: unknown
  try {
    input = await request.json()
  } catch {
    return NextResponse.json(INVALID_URL_ERROR, { status: 400 })
  }

  if (!hasValidUrl(input)) {
    return NextResponse.json(INVALID_URL_ERROR, { status: 400 })
  }

  const tags = (input as { tags?: unknown }).tags
  if (tags !== undefined && !isStringArray(tags)) {
    return NextResponse.json(INVALID_TAGS_ERROR, { status: 400 })
  }

  const entry = await createEntry(input)
  return NextResponse.json(entry, { status: 201 })
}
