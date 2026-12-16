'use client'

import { ArrowLeft, History, Plus } from 'lucide-react'
import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CompanyResearchCard } from '@/components/interview-prep/company-research-card'
import { RoundFormDialog, type RoundFormInput } from '@/components/interview-prep/round-form-dialog'
import { RoundList } from '@/components/interview-prep/round-list'
import type { CompanyResearch } from '@/lib/company-research/types'
import type { InterviewRound } from '@/lib/interview-prep/types'
import type { TrackerEntry } from '@/lib/tracker/types'

type Props = {
  params: Promise<{ trackerEntryId: string }>
}

export default function InterviewPrepPage({ params }: Props) {
  const { trackerEntryId } = use(params)

  const [trackerEntry, setTrackerEntry] = useState<TrackerEntry | null>(null)
  const [research, setResearch] = useState<CompanyResearch | null>(null)
  const [rounds, setRounds] = useState<InterviewRound[]>([])
  const [conversationCount, setConversationCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingRound, setEditingRound] = useState<InterviewRound | null>(null)

  async function refreshRounds() {
    const res = await fetch(`/api/interview-prep/rounds?trackerEntryId=${trackerEntryId}`)
    setRounds(await res.json())
  }

  useEffect(() => {
    async function load() {
      const trackerRes = await fetch('/api/tracker')
      const entries = (await trackerRes.json()) as TrackerEntry[]
      const entry = entries.find((e) => e.id === trackerEntryId) ?? null
      setTrackerEntry(entry)

      if (entry) {
        const [researchRes, convRes] = await Promise.all([
          fetch(`/api/company-research/${encodeURIComponent(entry.companyName)}`),
          fetch(`/api/tracker/conversations?trackerEntryId=${encodeURIComponent(entry.id)}`),
        ])
        setResearch(await researchRes.json())
        if (convRes.ok) {
          const conversations = (await convRes.json()) as unknown[]
          setConversationCount(conversations.length)
        }
      }

      await refreshRounds()
      setLoading(false)
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackerEntryId])

  async function handleSaveResearch(notes: string) {
    if (!trackerEntry) return
    const res = await fetch(`/api/company-research/${encodeURIComponent(trackerEntry.companyName)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes }),
    })
    setResearch(await res.json())
  }

  function openAddDialog() {
    setEditingRound(null)
    setDialogOpen(true)
  }

  function openEditDialog(round: InterviewRound) {
    setEditingRound(round)
    setDialogOpen(true)
  }

  async function handleSubmitRound(input: RoundFormInput) {
    if (editingRound) {
      await fetch(`/api/interview-prep/rounds/${editingRound.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
    } else {
      await fetch('/api/interview-prep/rounds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, trackerEntryId }),
      })
    }
    await refreshRounds()
  }

  async function handleDeleteRound(round: InterviewRound) {
    if (!confirm(`Delete this ${round.roundType} round?`)) return
    await fetch(`/api/interview-prep/rounds/${round.id}`, { method: 'DELETE' })
    await refreshRounds()
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </main>
    )
  }

  if (!trackerEntry) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-muted-foreground">Application not found.</p>
        <Link href="/tracker" className="mt-2 inline-flex items-center gap-1 text-sm text-primary">
          <ArrowLeft className="size-3.5" /> Back to tracker
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/tracker"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Back to tracker
        </Link>
        <Link
          href={`/tracker/${trackerEntry.id}`}
          className="inline-flex items-center gap-1.5 rounded-[4px] border border-(--rule) bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-(--rule-strong) hover:text-foreground"
        >
          <History className="size-3.5" />
          {conversationCount > 0 ? `Stage history (${conversationCount})` : 'Stage history'}
        </Link>
      </div>

      <h1 className="text-2xl font-semibold tracking-tight">{trackerEntry.companyName}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{trackerEntry.roleTitle}</p>

      <section className="mt-8">
        <h2 className="mb-2 text-xs font-bold tracking-[0.08em] text-muted-foreground uppercase">
          Company research
        </h2>
        <CompanyResearchCard
          notes={research?.notes ?? ''}
          updatedAt={research?.updatedAt}
          onSave={handleSaveResearch}
        />
      </section>

      <section className="mt-8">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-bold tracking-[0.08em] text-muted-foreground uppercase">
            Rounds
          </h2>
          <Button size="sm" onClick={openAddDialog}>
            <Plus className="size-4" />
            Add round
          </Button>
        </div>
        <RoundList rounds={rounds} onEdit={openEditDialog} onDelete={handleDeleteRound} />
      </section>

      <RoundFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        round={editingRound}
        onSubmit={handleSubmitRound}
      />
    </main>
  )
}
