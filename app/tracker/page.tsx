'use client'

import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { TrackerFormDialog } from '@/components/tracker/tracker-form-dialog'
import { TrackerBoard } from '@/components/tracker/tracker-board'
import type { Stage, TrackerEntry, TrackerEntryInput } from '@/lib/tracker/types'

export default function TrackerPage() {
  const [entries, setEntries] = useState<TrackerEntry[]>([])
  const [conversationCounts, setConversationCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<TrackerEntry | null>(null)

  async function refresh() {
    const [entriesRes, countsRes] = await Promise.all([
      fetch('/api/tracker'),
      fetch('/api/tracker/conversations?counts=true'),
    ])
    setEntries(await entriesRes.json())
    if (countsRes.ok) {
      setConversationCounts(await countsRes.json())
    }
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [entriesRes, countsRes] = await Promise.all([
          fetch('/api/tracker'),
          fetch('/api/tracker/conversations?counts=true'),
        ])
        if (cancelled) return
        setEntries(await entriesRes.json())
        if (countsRes.ok) {
          setConversationCounts(await countsRes.json())
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  function openAddDialog() {
    setEditingEntry(null)
    setDialogOpen(true)
  }

  function openEditDialog(entry: TrackerEntry) {
    setEditingEntry(entry)
    setDialogOpen(true)
  }

  async function handleSubmit(input: TrackerEntryInput) {
    if (editingEntry) {
      await fetch(`/api/tracker/${editingEntry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    } else {
      await fetch('/api/tracker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    }
    await refresh()
  }

  async function handleDelete(entry: TrackerEntry) {
    if (!confirm(`Delete ${entry.companyName} — ${entry.roleTitle}?`)) return
    await fetch(`/api/tracker/${entry.id}`, { method: 'DELETE' })
    await refresh()
  }

  async function handleMoveStage(entry: TrackerEntry, stage: Stage) {
    setEntries((prev) =>
      prev.map((e) => (e.id === entry.id ? { ...e, currentStage: stage } : e)),
    )
    await fetch(`/api/tracker/${entry.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentStage: stage }),
    })
    await refresh()
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Application Tracker</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Drag a card between columns to move it through your pipeline.
          </p>
        </div>
        <Button onClick={openAddDialog}>
          <Plus className="size-4" />
          Add application
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <TrackerBoard
          entries={entries}
          conversationCounts={conversationCounts}
          onEdit={openEditDialog}
          onDelete={handleDelete}
          onMoveStage={handleMoveStage}
        />
      )}

      <TrackerFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        entry={editingEntry}
        onSubmit={handleSubmit}
      />
    </main>
  )
}
