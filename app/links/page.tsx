'use client'

import { useEffect, useState } from 'react'
import { LayoutGrid, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LinkCards, type LinksView } from '@/components/links/link-cards'
import { LinkForm } from '@/components/links/link-form'
import { cn } from '@/lib/utils'
import type { LinkEntry, LinkEntryInput } from '@/lib/links/types'

export default function LinksPage() {
  const [entries, setEntries] = useState<LinkEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<LinksView>('tiles')

  async function refresh() {
    const res = await fetch('/api/links')
    setEntries(await res.json())
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  async function handleSubmit(input: LinkEntryInput) {
    await fetch('/api/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    await refresh()
  }

  async function handleRetry(entry: LinkEntry) {
    await fetch(`/api/links/${entry.id}/refetch`, { method: 'POST' })
    await refresh()
  }

  async function handleDelete(entry: LinkEntry) {
    if (!confirm(`Remove this link?\n${entry.url}`)) return
    await fetch(`/api/links/${entry.id}`, { method: 'DELETE' })
    await refresh()
  }

  async function handleUpdateTitle(entry: LinkEntry, title: string) {
    await fetch(`/api/links/${entry.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    })
    await refresh()
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Links</h1>
          <p className="mt-1 text-sm text-muted-foreground">Useful links, saved for later.</p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Tile view"
            aria-pressed={view === 'tiles'}
            className={cn(view === 'tiles' && 'bg-accent')}
            onClick={() => setView('tiles')}
          >
            <LayoutGrid className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Row view"
            aria-pressed={view === 'rows'}
            className={cn(view === 'rows' && 'bg-accent')}
            onClick={() => setView('rows')}
          >
            <List className="size-4" />
          </Button>
        </div>
      </div>

      <LinkForm onSubmit={handleSubmit} />

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <LinkCards
          entries={entries}
          view={view}
          onRetry={handleRetry}
          onDelete={handleDelete}
          onUpdateTitle={handleUpdateTitle}
        />
      )}
    </main>
  )
}
