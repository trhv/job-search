import { NextResponse } from 'next/server'
import { listCvFiles } from '@/lib/cv/service'

export const dynamic = 'force-dynamic'

export async function GET() {
  const files = await listCvFiles()
  return NextResponse.json(files, {
    headers: {
      'Cache-Control': 'no-store',
    },
  })
}
