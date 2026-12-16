'use client'

import {
  ArrowDownUp,
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  MessageSquareText,
  Plus,
  Search,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { use, useEffect, useMemo, useState } from 'react'
import { ConversationCard } from '@/components/tracker/conversation-card'
import {
  ConversationFormDialog,
  type ConversationFormValues,
} from '@/components/tracker/conversation-form-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  countConversationsByStage,
  filterConversations,
} from '@/lib/tracker/conversations/filter'
import type { StageConversation } from '@/lib/tracker/conversations/types'
import { STAGES, type Stage, type TrackerEntry } from '@/lib/tracker/types'

type Props = {
  params: Promise<{ id: string }>
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return iso
  }
}

export default function TrackerDetailPage({ params }: Props) {
  const { id } = use(params)

  const [entry, setEntry] = useState<TrackerEntry | null>(null)
  const [conversations, setConversations] = useState<StageConversation[]>([])
  const [loading, setLoading] = useState(true)

  const [selectedStage, setSelectedStage] = useState<Stage | 'All'>('All')
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState<'asc' | 'desc'>('asc')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingConversation, setEditingConversation] = useState<StageConversation | null>(null)

  async function refreshConversations() {
    const res = await fetch(`/api/tracker/conversations?trackerEntryId=${encodeURIComponent(id)}`)
    if (res.ok) {
      setConversations((await res.json()) as StageConversation[])
    }
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [entryRes, convRes] = await Promise.all([
          fetch(`/api/tracker/${encodeURIComponent(id)}`),
          fetch(`/api/tracker/conversations?trackerEntryId=${encodeURIComponent(id)}`),
        ])
        if (cancelled) return

        if (entryRes.ok) {
          setEntry((await entryRes.json()) as TrackerEntry)
        } else {
          setEntry(null)
        }

        if (convRes.ok) {
          setConversations((await convRes.json()) as StageConversation[])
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
  }, [id])

  const stageCounts = useMemo(() => countConversationsByStage(conversations), [conversations])

  const visibleConversations = useMemo(
    () => filterConversations(conversations, { stage: selectedStage, query, order }),
    [conversations, selectedStage, query, order],
  )

  const hasActiveFilters = selectedStage !== 'All' || query.trim().length > 0

  function openAddDialog() {
    setEditingConversation(null)
    setDialogOpen(true)
  }

  function openEditDialog(conversation: StageConversation) {
    setEditingConversation(conversation)
    setDialogOpen(true)
  }

  async function handleSubmitConversation(values: ConversationFormValues) {
    if (editingConversation) {
      const res = await fetch(`/api/tracker/conversations/${editingConversation.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      if (!res.ok) throw new Error('Failed to update conversation')
    } else {
      const res = await fetch('/api/tracker/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, trackerEntryId: id }),
      })
      if (!res.ok) throw new Error('Failed to save conversation')
    }
    await refreshConversations()
  }

  async function handleDeleteConversation(conversation: StageConversation) {
    if (!confirm(`Delete "${conversation.title}"?`)) return
    await fetch(`/api/tracker/conversations/${conversation.id}`, { method: 'DELETE' })
    await refreshConversations()
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-10">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </main>
    )
  }

  if (!entry) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-10">
        <p className="text-sm text-muted-foreground">Application not found.</p>
        <Link
          href="/tracker"
          className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" /> Back to tracker
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/tracker"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Back to tracker
        </Link>

        <Link
          href={`/interview-prep/${entry.id}`}
          className="inline-flex items-center gap-1.5 rounded-[4px] border border-(--rule) bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-(--rule-strong) hover:text-foreground"
        >
          <MessageSquareText className="size-3.5" />
          Interview prep
        </Link>
      </div>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight">{entry.companyName}</h1>
          <Badge variant="secondary">{entry.currentStage}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">{entry.roleTitle}</p>

        <div className="flex flex-wrap items-center gap-2">
          {entry.workMode && <Badge variant="outline">{entry.workMode}</Badge>}
          {entry.companySize && <Badge variant="outline">{entry.companySize}</Badge>}
          {entry.techStack.map((tech) => (
            <Badge key={tech} variant="secondary">
              {tech}
            </Badge>
          ))}
          {entry.jobPostingUrl && (
            <a
              href={entry.jobPostingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              Job posting <ExternalLink className="size-3" />
            </a>
          )}
        </div>

        {entry.notes && (
          <p className="rounded-[4px] border border-border bg-muted/30 px-3.5 py-2.5 text-sm whitespace-pre-wrap text-muted-foreground">
            {entry.notes}
          </p>
        )}
      </header>

      {entry.stageHistory.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-xs font-bold tracking-[0.08em] text-muted-foreground uppercase">
            Pipeline stage history
          </h2>
          <div className="nautical-card flex flex-wrap items-center gap-1.5 rounded-[4px] border border-(--rule) bg-card px-3.5 py-2.5 text-xs">
            {entry.stageHistory.map((event, index) => (
              <div key={`${event.stage}-${event.enteredAt}-${index}`} className="flex items-center gap-1.5">
                {index > 0 && <ChevronRight className="size-3 text-muted-foreground" />}
                <span className="font-medium text-foreground">{event.stage}</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {formatShortDate(event.enteredAt)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-bold tracking-[0.08em] text-muted-foreground uppercase">
              Stage conversations & transcripts ({conversations.length})
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Save call transcripts, email threads, and notes per stage to keep full context across rounds.
            </p>
          </div>
          <Button size="sm" onClick={openAddDialog}>
            <Plus className="size-4" />
            Add conversation
          </Button>
        </div>

        {conversations.length > 0 && (
          <div className="mb-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search titles, participants, takeaways, transcripts…"
                  className="pl-8 pr-8 text-sm"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              >
                <ArrowDownUp className="size-3.5" />
                {order === 'asc' ? 'Oldest first' : 'Newest first'}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by stage">
              <Button
                variant={selectedStage === 'All' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedStage('All')}
                className="h-7 text-xs"
              >
                All ({conversations.length})
              </Button>
              {STAGES.filter((stage) => stageCounts[stage] > 0).map((stage) => (
                <Button
                  key={stage}
                  variant={selectedStage === stage ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedStage(stage)}
                  className="h-7 text-xs"
                >
                  {stage} ({stageCounts[stage]})
                </Button>
              ))}
            </div>
          </div>
        )}

        {conversations.length === 0 ? (
          <div className="nautical-card flex flex-col items-start gap-3 rounded-[4px] border border-(--rule) bg-card p-6">
            <p className="text-sm text-muted-foreground">
              No conversations or transcripts logged for {entry.companyName} yet.
            </p>
            <Button variant="outline" size="sm" onClick={openAddDialog}>
              <Plus className="size-3.5" />
              Add your first conversation
            </Button>
          </div>
        ) : visibleConversations.length === 0 ? (
          <div className="nautical-card flex flex-col items-start gap-3 rounded-[4px] border border-(--rule) bg-card p-6">
            <p className="text-sm text-muted-foreground">
              No conversations match the current filter.
            </p>
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedStage('All')
                  setQuery('')
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {visibleConversations.map((conversation) => (
              <ConversationCard
                key={conversation.id}
                conversation={conversation}
                forceExpanded={query.trim().length > 0}
                onEdit={openEditDialog}
                onDelete={handleDeleteConversation}
              />
            ))}
          </div>
        )}
      </section>

      <ConversationFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        defaultStage={entry.currentStage}
        conversation={editingConversation}
        onSubmit={handleSubmitConversation}
      />
    </main>
  )
}
