'use client'

import { Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { TagFilterBar } from '@/components/tag-filter-bar'
import { Button } from '@/components/ui/button'
import { TechnicalFormDialog } from '@/components/technical-qa/technical-form-dialog'
import { TechnicalEntryList } from '@/components/technical-qa/technical-entry-list'
import { collectTags, filterByTags, toggleTag } from '@/lib/tags'
import type { TechnicalEntry, TechnicalEntryInput } from '@/lib/technical-qa/types'

export default function TechnicalQAPage() {
  const [entries, setEntries] = useState<TechnicalEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<TechnicalEntry | null>(null)
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const allTags = useMemo(() => collectTags(entries), [entries])
  const visibleEntries = useMemo(
    () => filterByTags(entries, selectedTags),
    [entries, selectedTags],
  )

  function handleToggleTag(tag: string) {
    setSelectedTags((prev) => toggleTag(prev, tag))
  }

  async function refresh() {
    const res = await fetch('/api/technical-qa')
    setEntries(await res.json())
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  function openAddDialog() {
    setEditingEntry(null)
    setDialogOpen(true)
  }

  function openEditDialog(entry: TechnicalEntry) {
    setEditingEntry(entry)
    setDialogOpen(true)
  }

  async function handleSubmit(input: TechnicalEntryInput) {
    if (editingEntry) {
      await fetch(`/api/technical-qa/${editingEntry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    } else {
      await fetch('/api/technical-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    }
    await refresh()
  }

  async function handleDelete(entry: TechnicalEntry) {
    if (!confirm(`Delete "${entry.question}"?`)) return
    await fetch(`/api/technical-qa/${entry.id}`, { method: 'DELETE' })
    await refresh()
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Technical Questions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Technical interview questions and answers for prep review.
          </p>
        </div>
        <Button onClick={openAddDialog}>
          <Plus className="size-4" />
          Add question
        </Button>
      </div>

      <TagFilterBar
        tags={allTags}
        selectedTags={selectedTags}
        onToggleTag={handleToggleTag}
        onClear={() => setSelectedTags([])}
      />

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <TechnicalEntryList
          entries={visibleEntries}
          selectedTags={selectedTags}
          onTagClick={handleToggleTag}
          onEdit={openEditDialog}
          onDelete={handleDelete}
        />
      )}

      <TechnicalFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        entry={editingEntry}
        onSubmit={handleSubmit}
      />
    </main>
  )
}
