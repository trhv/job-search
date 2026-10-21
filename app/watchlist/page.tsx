'use client'

import { LayoutGrid, List, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { WatchlistFormDialog } from '@/components/watchlist/watchlist-form-dialog'
import { WatchlistCards } from '@/components/watchlist/watchlist-cards'
import { WatchlistRows } from '@/components/watchlist/watchlist-rows'
import { cn } from '@/lib/utils'
import type { WatchlistEntry, WatchlistEntryInput } from '@/lib/watchlist/types'

type Layout = 'cards' | 'rows'

const LAYOUT_STORAGE_KEY = 'watchlist-layout'

function readStoredLayout(): Layout {
  try {
    return localStorage.getItem(LAYOUT_STORAGE_KEY) === 'rows' ? 'rows' : 'cards'
  } catch {
    return 'cards'
  }
}

export default function WatchlistPage() {
  const [entries, setEntries] = useState<WatchlistEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<WatchlistEntry | null>(null)
  const [layout, setLayout] = useState<Layout>('cards')
  const [reorderError, setReorderError] = useState<string | null>(null)

  async function refresh() {
    const res = await fetch('/api/watchlist')
    setEntries(await res.json())
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
    // Read after mount so the server render (no localStorage) matches the first client render.
    setLayout(readStoredLayout())
  }, [])

  function changeLayout(next: Layout) {
    setLayout(next)
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, next)
    } catch {
      // Storage unavailable (private mode etc.) — the choice just won't be remembered.
    }
  }

  async function handleReorder(reordered: WatchlistEntry[]) {
    const previous = entries
    setEntries(reordered)
    setReorderError(null)
    try {
      const res = await fetch('/api/watchlist/order', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: reordered.map((entry) => entry.id) }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
    } catch {
      setEntries(previous)
      setReorderError("Couldn't save the new order — reverted.")
    }
  }

  function openAddDialog() {
    setEditingEntry(null)
    setDialogOpen(true)
  }

  function openEditDialog(entry: WatchlistEntry) {
    setEditingEntry(entry)
    setDialogOpen(true)
  }

  async function handleSubmit(input: WatchlistEntryInput) {
    if (editingEntry) {
      await fetch(`/api/watchlist/${editingEntry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    } else {
      await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    }
    await refresh()
  }

  async function handleDelete(entry: WatchlistEntry) {
    if (!confirm(`Remove ${entry.companyName} from your watchlist?`)) return
    await fetch(`/api/watchlist/${entry.id}`, { method: 'DELETE' })
    await refresh()
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Company Watchlist</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Companies to check for openings later.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-border p-0.5" role="group" aria-label="Layout">
            {(
              [
                { value: 'cards', label: 'Cards', Icon: LayoutGrid },
                { value: 'rows', label: 'Rows', Icon: List },
              ] as const
            ).map(({ value, label, Icon }) => (
              <Button
                key={value}
                variant="ghost"
                size="sm"
                aria-pressed={layout === value}
                onClick={() => changeLayout(value)}
                className={cn(layout === value && 'bg-muted text-foreground')}
              >
                <Icon className="size-4" />
                {label}
              </Button>
            ))}
          </div>
          <Button onClick={openAddDialog}>
            <Plus className="size-4" />
            Add company
          </Button>
        </div>
      </div>

      {reorderError && <p className="mb-4 text-sm text-destructive">{reorderError}</p>}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : layout === 'rows' && entries.length > 0 ? (
        <WatchlistRows
          entries={entries}
          onReorder={handleReorder}
          onEdit={openEditDialog}
          onDelete={handleDelete}
        />
      ) : (
        <WatchlistCards entries={entries} onEdit={openEditDialog} onDelete={handleDelete} />
      )}

      <WatchlistFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        entry={editingEntry}
        onSubmit={handleSubmit}
      />
    </main>
  )
}
