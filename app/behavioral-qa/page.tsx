'use client'

import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { BehavioralFormDialog } from '@/components/behavioral-qa/behavioral-form-dialog'
import { BehavioralEntryList } from '@/components/behavioral-qa/behavioral-entry-list'
import type { BehavioralEntry, BehavioralEntryInput } from '@/lib/behavioral-qa/types'

export default function BehavioralQAPage() {
  const [entries, setEntries] = useState<BehavioralEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<BehavioralEntry | null>(null)

  async function refresh() {
    const res = await fetch('/api/behavioral-qa')
    setEntries(await res.json())
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  function openAddDialog() {
    setEditingEntry(null)
    setDialogOpen(true)
  }

  function openEditDialog(entry: BehavioralEntry) {
    setEditingEntry(entry)
    setDialogOpen(true)
  }

  async function handleSubmit(input: BehavioralEntryInput) {
    if (editingEntry) {
      await fetch(`/api/behavioral-qa/${editingEntry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    } else {
      await fetch('/api/behavioral-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    }
    await refresh()
  }

  async function handleDelete(entry: BehavioralEntry) {
    if (!confirm(`Delete "${entry.question}"?`)) return
    await fetch(`/api/behavioral-qa/${entry.id}`, { method: 'DELETE' })
    await refresh()
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Behavioral Questions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            STAR-style behavioral questions and answers for prep review.
          </p>
        </div>
        <Button onClick={openAddDialog}>
          <Plus className="size-4" />
          Add question
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <BehavioralEntryList entries={entries} onEdit={openEditDialog} onDelete={handleDelete} />
      )}

      <BehavioralFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        entry={editingEntry}
        onSubmit={handleSubmit}
      />
    </main>
  )
}
