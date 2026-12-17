'use client'

import { useState } from 'react'
import { ExternalLink, Pencil, Send, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { WatchlistEntry } from '@/lib/watchlist/types'

export function LinkChip({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 rounded-[2px] border border-(--rule) bg-background px-[9px] py-1 font-mono text-[0.72rem] text-foreground transition-colors hover:border-(--rule-strong)"
    >
      {children}
      <ExternalLink className="size-3" />
    </a>
  )
}

function initials(companyName: string): string {
  const words = companyName.trim().split(/[\s.-]+/).filter(Boolean)
  const letters = words.length > 1 ? words[0][0] + words[1][0] : companyName.trim().slice(0, 2)
  return letters.toUpperCase()
}

export function CompanyLogo({ companyName, logoUrl }: { companyName: string; logoUrl?: string }) {
  const [failed, setFailed] = useState(false)
  const boxClass =
    'flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-(--rule)'

  if (!logoUrl || failed) {
    return (
      <div className={cn(boxClass, 'bg-background font-mono text-xs font-bold text-muted-foreground')}>
        {initials(companyName)}
      </div>
    )
  }

  return (
    <div className={cn(boxClass, 'bg-white p-1')}>
      {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary third-party hosts */}
      <img
        src={logoUrl}
        alt=""
        className="size-full object-contain"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  )
}

type Props = {
  entries: WatchlistEntry[]
  selectedTags?: string[]
  onTagClick?: (tag: string) => void
  onPromote: (entry: WatchlistEntry) => void
  onEdit: (entry: WatchlistEntry) => void
  onDelete: (entry: WatchlistEntry) => void
}

export function WatchlistCards({
  entries,
  selectedTags = [],
  onTagClick,
  onPromote,
  onEdit,
  onDelete,
}: Props) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1 rounded-2xl border border-dashed border-border py-16 text-center">
        <p className="text-sm font-medium text-foreground">
          {selectedTags.length > 0 ? 'No companies match these tags' : 'No companies yet'}
        </p>
        <p className="text-sm text-muted-foreground">
          {selectedTags.length > 0
            ? 'Try clearing or changing your tag filter.'
            : "Add a company you'd like to check for openings later."}
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => (
        <div
          key={entry.id}
          className="nautical-card group relative flex flex-col rounded-[4px] border border-(--rule) bg-card px-[22px] pt-[22px] pb-5 text-foreground shadow-(--hw-shadow) transition-colors duration-150 hover:border-(--rule-strong)"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-3">
              <CompanyLogo key={entry.logoUrl} companyName={entry.companyName} logoUrl={entry.logoUrl} />
              <h3 className="truncate text-xl leading-none font-bold tracking-[0.01em] uppercase">
                {entry.companyName}
              </h3>
            </div>
          </div>

          {(entry.websiteUrl || entry.careersUrl) && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {entry.websiteUrl && <LinkChip href={entry.websiteUrl}>Website</LinkChip>}
              {entry.careersUrl && <LinkChip href={entry.careersUrl}>Careers</LinkChip>}
            </div>
          )}

          {entry.tags && entry.tags.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {entry.tags.map((tag) => {
                const active = selectedTags.includes(tag)
                return onTagClick ? (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onTagClick(tag)}
                    className="cursor-pointer"
                  >
                    <Badge variant={active ? 'default' : 'outline'}>{tag}</Badge>
                  </button>
                ) : (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                )
              })}
            </div>
          )}

          {entry.whyInterested && (
            <p className="mb-3 max-w-[48ch] border-l-[3px] border-brass py-0.5 pl-3.5 text-sm text-muted-foreground">
              {entry.whyInterested}
            </p>
          )}

          {entry.notes && (
            <p className="max-w-[48ch] text-[0.93rem] text-muted-foreground">{entry.notes}</p>
          )}

          <div className="mt-auto flex items-center justify-between gap-2 pt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPromote(entry)}
              className="h-7 gap-1.5 px-2.5 text-xs"
            >
              <Send className="size-3" />
              Promote to Tracker
            </Button>
            <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              <Button variant="ghost" size="icon-sm" onClick={() => onEdit(entry)} aria-label="Edit">
                <Pencil className="size-3.5" />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={() => onDelete(entry)} aria-label="Delete">
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
