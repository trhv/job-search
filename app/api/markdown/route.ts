import { NextResponse } from 'next/server'
import { createDocument, listDocumentSummaries } from '@/lib/markdown/service'
import type { CreateMarkdownDocInput } from '@/lib/markdown/types'

const INVALID_DOC_ERROR = { error: 'Document content is required, and either title or filename must be provided' }

function parseDocInput(body: unknown): CreateMarkdownDocInput | null {
  if (typeof body !== 'object' || body === null) return null
  const input = body as Partial<CreateMarkdownDocInput>

  const content = typeof input.content === 'string' ? input.content : null
  if (content === null) return null

  const title = typeof input.title === 'string' ? input.title.trim() : ''
  const filename = typeof input.filename === 'string' && input.filename.trim() ? input.filename.trim() : undefined

  if (!title && !filename) return null

  return {
    title: title || filename || 'Untitled Document',
    filename,
    content,
  }
}

export async function GET() {
  const documents = await listDocumentSummaries()
  return NextResponse.json(documents)
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(INVALID_DOC_ERROR, { status: 400 })
  }

  const input = parseDocInput(body)
  if (!input) {
    return NextResponse.json(INVALID_DOC_ERROR, { status: 400 })
  }

  const doc = await createDocument(input)
  return NextResponse.json(doc, { status: 201 })
}
