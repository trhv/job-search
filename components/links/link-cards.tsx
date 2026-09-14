'use client'

import { ExternalLink, RefreshCw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { LinkEntry } from '@/lib/links/types'

type Props = {
  entries: LinkEntry[]
  onRetry: (entry: LinkEntry) => void
  onDelete: (entry: LinkEntry) => void
}

export function LinkCards({ entries, onRetry, onDelete }: Props) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1 rounded-2xl border border-dashed border-border py-16 text-center">
        <p className="text-sm font-medium text-foreground">No links yet</p>
        <p className="text-sm text-muted-foreground">Save a useful link to see it here.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => (
        <div
          key={entry.id}
          className="nautical-card group relative flex flex-col overflow-hidden rounded-[4px] border border-(--rule) bg-card text-foreground shadow-(--hw-shadow) transition-colors duration-150 hover:border-(--rule-strong)"
        >
          {entry.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={entry.imageUrl} alt="" className="h-36 w-full object-cover" />
          )}

          <div className="flex flex-1 flex-col px-[22px] pt-[18px] pb-5">
            <a
              href={entry.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-1 inline-flex items-center gap-1 text-base leading-snug font-bold tracking-[0.01em] hover:underline"
            >
              {entry.title || entry.url}
              <ExternalLink className="size-3.5 shrink-0" />
            </a>

            {entry.description && (
              <p className="line-clamp-3 text-sm text-muted-foreground">{entry.description}</p>
            )}

            {entry.fetchFailed && (
              <p className="mt-2 text-xs text-muted-foreground">Preview unavailable.</p>
            )}

            <div className="mt-auto flex justify-end gap-1 pt-3 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              {entry.fetchFailed && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onRetry(entry)}
                  aria-label="Retry fetch"
                >
                  <RefreshCw className="size-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onDelete(entry)}
                aria-label="Delete"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
