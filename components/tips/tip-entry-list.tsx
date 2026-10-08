'use client'

import { Eye, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { TipEntry } from '@/lib/tips/types'
import { TipViewDialog } from './tip-view-dialog'

const CONTENT_CLAMP_THRESHOLD = 240

type Props = {
  entries: TipEntry[]
  onEdit: (entry: TipEntry) => void
  onDelete: (entry: TipEntry) => void
}

export function TipEntryList({ entries, onEdit, onDelete }: Props) {
  const [viewingEntry, setViewingEntry] = useState<TipEntry | null>(null)

  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No tips yet.</p>
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry) => (
        <TipEntryRow
          key={entry.id}
          entry={entry}
          onView={setViewingEntry}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
      <TipViewDialog
        key={viewingEntry?.id}
        entry={viewingEntry}
        onOpenChange={(open) => !open && setViewingEntry(null)}
      />
    </div>
  )
}

function TipEntryRow({
  entry,
  onView,
  onEdit,
  onDelete,
}: {
  entry: TipEntry
  onView: (entry: TipEntry) => void
  onEdit: (entry: TipEntry) => void
  onDelete: (entry: TipEntry) => void
}) {
  const isLong = entry.content.length > CONTENT_CLAMP_THRESHOLD

  return (
    <div className="nautical-card flex flex-col gap-2 rounded-[4px] border border-(--rule) p-4">
      <div className="flex items-start justify-between gap-4">
        <p className="font-medium">{entry.title}</p>
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => onView(entry)} aria-label="View">
            <Eye className="size-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => onEdit(entry)} aria-label="Edit">
            <Pencil className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onDelete(entry)}
            aria-label="Delete"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
      <p
        className={`whitespace-pre-wrap text-sm text-muted-foreground ${
          isLong ? 'line-clamp-4' : ''
        }`}
      >
        {entry.content}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => onView(entry)}
          className="self-start text-xs font-medium text-primary hover:underline"
        >
          View full tip
        </button>
      )}
      {entry.category && (
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline">{entry.category}</Badge>
        </div>
      )}
    </div>
  )
}
