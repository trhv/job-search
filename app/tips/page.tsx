'use client'

import { Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TipFormDialog } from '@/components/tips/tip-form-dialog'
import { TipEntryList } from '@/components/tips/tip-entry-list'
import type { TipEntry, TipEntryInput } from '@/lib/tips/types'

export default function TipsPage() {
  const [entries, setEntries] = useState<TipEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<TipEntry | null>(null)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  async function refresh() {
    const res = await fetch('/api/tips')
    setEntries(await res.json())
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  const categories = useMemo(
    () =>
      Array.from(
        new Set(entries.map((e) => e.category).filter((c): c is string => Boolean(c))),
      ).sort(),
    [entries],
  )

  const visibleEntries = useMemo(
    () => (activeCategory ? entries.filter((e) => e.category === activeCategory) : entries),
    [entries, activeCategory],
  )

  function openAddDialog() {
    setEditingEntry(null)
    setDialogOpen(true)
  }

  function openEditDialog(entry: TipEntry) {
    setEditingEntry(entry)
    setDialogOpen(true)
  }

  async function handleSubmit(input: TipEntryInput) {
    if (editingEntry) {
      await fetch(`/api/tips/${editingEntry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    } else {
      await fetch('/api/tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    }
    await refresh()
  }

  async function handleDelete(entry: TipEntry) {
    if (!confirm(`Delete "${entry.title}"?`)) return
    await fetch(`/api/tips/${entry.id}`, { method: 'DELETE' })
    await refresh()
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tips</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Things to say and do during your job search.
          </p>
        </div>
        <Button onClick={openAddDialog}>
          <Plus className="size-4" />
          Add tip
        </Button>
      </div>

      {categories.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className={cn(
              'rounded-full border border-(--rule) px-3 py-1 text-xs font-medium',
              activeCategory === null ? 'bg-primary/10 text-primary' : 'text-muted-foreground',
            )}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={cn(
                'rounded-full border border-(--rule) px-3 py-1 text-xs font-medium',
                activeCategory === category ? 'bg-primary/10 text-primary' : 'text-muted-foreground',
              )}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <TipEntryList entries={visibleEntries} onEdit={openEditDialog} onDelete={handleDelete} />
      )}

      <TipFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        entry={editingEntry}
        onSubmit={handleSubmit}
      />
    </main>
  )
}
