'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import type { TechnicalEntry } from '@/lib/technical-qa/types'

type Props = {
  params: Promise<{ id: string }>
}

export default function TechnicalQADetailPage({ params }: Props) {
  const { id } = use(params)

  const [entry, setEntry] = useState<TechnicalEntry | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/technical-qa')
      const entries = (await res.json()) as TechnicalEntry[]
      setEntry(entries.find((e) => e.id === id) ?? null)
      setLoading(false)
    }
    load()
  }, [id])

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
        <Link href="/technical-qa" className="mt-2 inline-flex items-center gap-1 text-sm text-primary">
          <ArrowLeft className="size-3.5" /> Back to technical questions
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Link
        href="/technical-qa"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Back to technical questions
      </Link>

      <h1 className="text-2xl font-semibold tracking-tight">{entry.question}</h1>

      <p className="mt-6 whitespace-pre-wrap text-sm text-muted-foreground">{entry.answer}</p>

      {entry.diagramUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={entry.diagramUrl}
          alt="Diagram"
          className="mt-6 max-h-96 w-full rounded-[4px] border border-(--rule) object-contain"
        />
      )}

      {entry.tags.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-1.5">
          {entry.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </main>
  )
}
