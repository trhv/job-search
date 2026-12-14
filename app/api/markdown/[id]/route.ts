import { NextResponse } from 'next/server'
import { deleteDocument, getDocumentById } from '@/lib/markdown/service'

type Params = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params
  const decodedId = decodeURIComponent(id)
  const doc = await getDocumentById(decodedId)

  if (!doc) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 })
  }

  return NextResponse.json(doc)
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params
  const decodedId = decodeURIComponent(id)

  if (decodedId.startsWith('workspace:')) {
    return NextResponse.json({ error: 'Cannot delete workspace files' }, { status: 400 })
  }

  const success = await deleteDocument(decodedId)
  if (!success) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
