'use client'

import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { WatchlistFormDialog } from '@/components/watchlist/watchlist-form-dialog'
import { WatchlistCards } from '@/components/watchlist/watchlist-cards'
import type { WatchlistEntry, WatchlistEntryInput } from '@/lib/watchlist/types'

export default function WatchlistPage() {
  const [entries, setEntries] = useState<WatchlistEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<WatchlistEntry | null>(null)

  async function refresh() {
    const res = await fetch('/api/watchlist')
    setEntries(await res.json())
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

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
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Company Watchlist</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Companies to check for openings later.
          </p>
        </div>
        <Button onClick={openAddDialog}>
          <Plus className="size-4" />
          Add company
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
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
