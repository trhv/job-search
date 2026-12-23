'use client'

import { ArrowLeft, Check, ChevronLeft, ChevronRight, Copy, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { MarkdownRenderer } from '@/components/markdown/markdown-renderer'
import { TipFormDialog } from '@/components/tips/tip-form-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { detectTextDirection } from '@/lib/text-direction'
import { getEntryNavigation } from '@/lib/tips/navigation'
import type { TipEntry, TipEntryInput } from '@/lib/tips/types'

type Props = {
  id: string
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

export function TipDetailClient({ id }: Props) {
  const router = useRouter()

  const [entries, setEntries] = useState<TipEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copied = copiedId === id

  async function refresh() {
    const res = await fetch('/api/tips')
    if (res.ok) {
      setEntries((await res.json()) as TipEntry[])
    }
  }

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch('/api/tips')
        if (!cancelled && res.ok) {
          setEntries((await res.json()) as TipEntry[])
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
    if (!entry?.content) return
    try {
      await navigator.clipboard.writeText(entry.content)
      const currentId = entry.id
      setCopiedId(currentId)
      setTimeout(() => {
        setCopiedId((prevId) => (prevId === currentId ? null : prevId))
      }, 2000)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  async function handleEditSubmit(input: TipEntryInput) {
    if (!entry) return
    await fetch(`/api/tips/${entry.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    await refresh()
  }

  async function handleDelete() {
    if (!entry) return
    if (!confirm(`Delete "${entry.title}"?`)) return
    await fetch(`/api/tips/${entry.id}`, { method: 'DELETE' })
    router.push('/tips')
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
        <p className="text-sm text-muted-foreground">Tip not found.</p>
        <Link
          href="/tips"
          className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" /> Back to tips
        </Link>
      </main>
    )
  }

  const titleDir = detectTextDirection(entry.title)
  const hasContent = entry.content.trim().length > 0
  const contentDir = detectTextDirection(entry.content || entry.title)

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/tips"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Back to tips
        </Link>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            #{position} / {total}
          </span>
          {hasContent && (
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
          dir={titleDir}
          className="text-2xl font-semibold leading-snug tracking-tight text-foreground"
        >
          {entry.title}
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {entry.category ? (
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline">{entry.category}</Badge>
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
        {hasContent ? (
          <MarkdownRenderer
            content={entry.content}
            dir={contentDir}
            preserveLineBreaks
            proseSize="base"
          />
        ) : (
          <div className="flex flex-col items-start gap-3 py-4">
            <p className="text-sm text-muted-foreground">No content written yet.</p>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="size-3.5" />
              Add content
            </Button>
          </div>
        )}
      </article>

      {(prev || next) && (
        <nav
          aria-label="Tip navigation"
          className="mt-8 grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={`/tips/${prev.id}`}
              className="nautical-card group flex flex-col gap-1.5 rounded-[4px] border border-(--rule) bg-card p-4 transition-colors hover:border-primary/50"
            >
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground group-hover:text-primary">
                <ChevronLeft className="size-3.5" />
                Previous · #{position - 1}
              </span>
              <span
                dir={detectTextDirection(prev.title)}
                className="line-clamp-2 text-sm font-medium text-foreground"
              >
                {prev.title}
              </span>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}

          {next && (
            <Link
              href={`/tips/${next.id}`}
              className="nautical-card group flex flex-col gap-1.5 rounded-[4px] border border-(--rule) bg-card p-4 text-right transition-colors hover:border-primary/50"
            >
              <span className="inline-flex items-center justify-end gap-1 text-xs font-medium text-muted-foreground group-hover:text-primary">
                Next · #{position + 1}
                <ChevronRight className="size-3.5" />
              </span>
              <span
                dir={detectTextDirection(next.title)}
                className="line-clamp-2 text-sm font-medium text-foreground"
              >
                {next.title}
              </span>
            </Link>
          )}
        </nav>
      )}

      <TipFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        entry={entry}
        onSubmit={handleEditSubmit}
      />
    </main>
  )
}
