'use client'

import { useEffect, useState } from 'react'
import { LinkCards } from '@/components/links/link-cards'
import { LinkForm } from '@/components/links/link-form'
import type { LinkEntry, LinkEntryInput } from '@/lib/links/types'

export default function LinksPage() {
  const [entries, setEntries] = useState<LinkEntry[]>([])
  const [loading, setLoading] = useState(true)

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

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Links</h1>
        <p className="mt-1 text-sm text-muted-foreground">Useful links, saved for later.</p>
      </div>

      <LinkForm onSubmit={handleSubmit} />

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <LinkCards entries={entries} onRetry={handleRetry} onDelete={handleDelete} />
      )}
    </main>
  )
}
