import { NextResponse } from 'next/server'
import { fillMissingLogos } from '@/lib/watchlist/service'

export async function POST() {
  const filled = await fillMissingLogos()
  return NextResponse.json({ filled })
}
