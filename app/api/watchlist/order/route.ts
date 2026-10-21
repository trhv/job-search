import { NextResponse } from 'next/server'
import { reorderEntries } from '@/lib/watchlist/service'

export async function PUT(request: Request) {
  const { ids } = (await request.json()) as { ids?: unknown }
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string')) {
    return NextResponse.json({ error: 'ids must be an array of strings' }, { status: 400 })
  }

  const entries = await reorderEntries(ids)
  if (!entries) {
    return NextResponse.json(
      { error: 'ids must match the current watchlist exactly' },
      { status: 400 },
    )
  }
  return NextResponse.json(entries)
}
