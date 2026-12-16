'use client'

import { ArrowLeft, Check, ChevronLeft, ChevronRight, Copy, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { use, useEffect, useMemo, useState } from 'react'
import { BehavioralFormDialog } from '@/components/behavioral-qa/behavioral-form-dialog'
import { MarkdownRenderer } from '@/components/markdown/markdown-renderer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getEntryNavigation } from '@/lib/behavioral-qa/navigation'
import type { BehavioralEntry, BehavioralEntryInput } from '@/lib/behavioral-qa/types'
import { detectTextDirection } from '@/lib/text-direction'

type Props = {
  params: Promise<{ id: string }>
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return iso
  }
}

export default function BehavioralQADetailPage({ params }: Props) {
  const { id } = use(params)
  const router = useRouter()

  const [entries, setEntries] = useState<BehavioralEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copied = copiedId === id

  async function refresh() {
    const res = await fetch('/api/behavioral-qa')
    if (res.ok) {
      setEntries((await res.json()) as BehavioralEntry[])
    }
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch('/api/behavioral-qa')
        if (!cancelled && res.ok) {
          setEntries((await res.json()) as BehavioralEntry[])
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

  const { entry, position, total, prev, next } = useMemo(
    () => getEntryNavigation(entries, id),
    [entries, id],
  )

  async function handleCopy() {
    if (!entry?.answer) return
    try {
      await navigator.clipboard.writeText(entry.answer)
      const currentId = entry.id
      setCopiedId(currentId)
      setTimeout(() => {
        setCopiedId((prevId) => (prevId === currentId ? null : prevId))
      }, 2000)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  async function handleEditSubmit(input: BehavioralEntryInput) {
    if (!entry) return
    await fetch(`/api/behavioral-qa/${entry.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    await refresh()
  }

  async function handleDelete() {
    if (!entry) return
    if (!confirm(`Delete "${entry.question}"?`)) return
    await fetch(`/api/behavioral-qa/${entry.id}`, { method: 'DELETE' })
    router.push('/behavioral-qa')
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </main>
    )
  }

  if (!entry) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-sm text-muted-foreground">Question not found.</p>
        <Link
          href="/behavioral-qa"
          className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" /> Back to behavioral questions
        </Link>
      </main>
    )
  }

  const questionDir = detectTextDirection(entry.question)
  const hasAnswer = entry.answer.trim().length > 0
  const answerDir = detectTextDirection(entry.answer || entry.question)

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/behavioral-qa"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Back to behavioral questions
        </Link>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            #{position} / {total}
          </span>
          {hasAnswer && (
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="size-3.5 text-phosphor" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  Copy
                </>
              )}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil className="size-3.5" />
            Edit
          </Button>
          <Button variant="outline" size="sm" onClick={handleDelete}>
            <Trash2 className="size-3.5" />
            Delete
          </Button>
        </div>
      </div>

      <header className="space-y-3">
        <h1
          dir={questionDir}
          className="text-2xl font-semibold leading-snug tracking-tight text-foreground"
        >
          {entry.question}
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {entry.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {entry.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : (
            <div />
          )}
          <span className="text-xs text-muted-foreground">
            Updated {formatDate(entry.updatedAt)}
          </span>
        </div>
      </header>

      <article className="nautical-card mt-6 rounded-[4px] border border-(--rule) bg-card p-6 sm:p-8">
        {hasAnswer ? (
          <MarkdownRenderer
            content={entry.answer}
            dir={answerDir}
            preserveLineBreaks
            proseSize="base"
          />
        ) : (
          <div className="flex flex-col items-start gap-3 py-4">
            <p className="text-sm text-muted-foreground">No answer written yet.</p>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="size-3.5" />
              Add answer
            </Button>
          </div>
        )}
      </article>

      {(prev || next) && (
        <nav
          aria-label="Question navigation"
          className="mt-8 grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={`/behavioral-qa/${prev.id}`}
              className="nautical-card group flex flex-col gap-1.5 rounded-[4px] border border-(--rule) bg-card p-4 transition-colors hover:border-primary/50"
            >
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground group-hover:text-primary">
                <ChevronLeft className="size-3.5" />
                Previous · #{position - 1}
              </span>
              <span
                dir={detectTextDirection(prev.question)}
                className="line-clamp-2 text-sm font-medium text-foreground"
              >
                {prev.question}
              </span>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}

          {next && (
            <Link
              href={`/behavioral-qa/${next.id}`}
              className="nautical-card group flex flex-col gap-1.5 rounded-[4px] border border-(--rule) bg-card p-4 text-right transition-colors hover:border-primary/50"
            >
              <span className="inline-flex items-center justify-end gap-1 text-xs font-medium text-muted-foreground group-hover:text-primary">
                Next · #{position + 1}
                <ChevronRight className="size-3.5" />
              </span>
              <span
                dir={detectTextDirection(next.question)}
                className="line-clamp-2 text-sm font-medium text-foreground"
              >
                {next.question}
              </span>
            </Link>
          )}
        </nav>
      )}

      <BehavioralFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        entry={entry}
        onSubmit={handleEditSubmit}
      />
    </main>
  )
}
