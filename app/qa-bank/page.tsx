'use client'

import { Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { QAFormDialog } from '@/components/qa-bank/qa-form-dialog'
import { QAEntryList } from '@/components/qa-bank/qa-entry-list'
import type { QAEntry, QAEntryInput } from '@/lib/qa-bank/types'
import { cn } from '@/lib/utils'

export default function QABankPage() {
  const [entries, setEntries] = useState<QAEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<QAEntry | null>(null)
  const [activeTag, setActiveTag] = useState<string | null>(null)

  async function refresh() {
    const res = await fetch('/api/qa-bank')
    setEntries(await res.json())
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  const allTags = useMemo(
    () => Array.from(new Set(entries.flatMap((entry) => entry.tags))).sort(),
    [entries],
  )

  const visibleEntries = activeTag
    ? entries.filter((entry) => entry.tags.includes(activeTag))
    : entries

  function openAddDialog() {
    setEditingEntry(null)
    setDialogOpen(true)
  }

  function openEditDialog(entry: QAEntry) {
    setEditingEntry(entry)
    setDialogOpen(true)
  }

  async function handleSubmit(input: QAEntryInput) {
    if (editingEntry) {
      await fetch(`/api/qa-bank/${editingEntry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    } else {
      await fetch('/api/qa-bank', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    }
    await refresh()
  }

  async function handleDelete(entry: QAEntry) {
    if (!confirm(`Delete "${entry.question}"?`)) return
    await fetch(`/api/qa-bank/${entry.id}`, { method: 'DELETE' })
    await refresh()
  }

  function toggleTag(tag: string) {
    setActiveTag((current) => (current === tag ? null : tag))
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">QA Bank</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Interview questions and answers for prep review.
          </p>
        </div>
        <Button onClick={openAddDialog}>
          <Plus className="size-4" />
          Add question
        </Button>
      </div>

      {allTags.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-1.5">
          {allTags.map((tag) => (
            <Badge
              key={tag}
              variant={activeTag === tag ? 'default' : 'outline'}
              onClick={() => toggleTag(tag)}
              className={cn('cursor-pointer')}
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <QAEntryList entries={visibleEntries} onEdit={openEditDialog} onDelete={handleDelete} />
      )}

      <QAFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        entry={editingEntry}
        onSubmit={handleSubmit}
      />
    </main>
  )
}
