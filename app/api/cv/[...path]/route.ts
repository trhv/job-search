import { NextResponse } from 'next/server'
import { readCvFile } from '@/lib/cv/service'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ path: string[] }> }

function buildContentDisposition(filename: string, asAttachment: boolean): string {
  const disposition = asAttachment ? 'attachment' : 'inline'
  const asciiFallback = filename.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_')
  const encoded = encodeURIComponent(filename).replace(
    /['()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  )
  return `${disposition}; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`
}

export async function GET(request: Request, { params }: Params) {
  const { path: segments } = await params
  const relativePath = segments.join('/')
  const file = await readCvFile(relativePath)

  if (!file) {
    return NextResponse.json({ error: 'CV file not found' }, { status: 404 })
  }

  const url = new URL(request.url)
  const asAttachment = url.searchParams.get('download') === '1'

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': buildContentDisposition(file.filename, asAttachment),
      'Content-Length': String(file.sizeBytes),
      'Cache-Control': 'no-store',
    },
  })
}
