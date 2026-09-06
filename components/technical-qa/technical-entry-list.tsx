'use client'

import { Eye, ImageIcon, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { TechnicalEntry } from '@/lib/technical-qa/types'
import { TechnicalViewDialog } from './technical-view-dialog'

const ANSWER_CLAMP_THRESHOLD = 240

type Props = {
  entries: TechnicalEntry[]
  onEdit: (entry: TechnicalEntry) => void
  onDelete: (entry: TechnicalEntry) => void
}

export function TechnicalEntryList({ entries, onEdit, onDelete }: Props) {
  const [viewingEntry, setViewingEntry] = useState<TechnicalEntry | null>(null)

  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No questions yet.</p>
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry) => (
        <TechnicalEntryRow
          key={entry.id}
          entry={entry}
          onView={setViewingEntry}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
      <TechnicalViewDialog
        entry={viewingEntry}
        onOpenChange={(open) => !open && setViewingEntry(null)}
      />
    </div>
  )
}

function TechnicalEntryRow({
  entry,
  onView,
  onEdit,
  onDelete,
}: {
  entry: TechnicalEntry
  onView: (entry: TechnicalEntry) => void
  onEdit: (entry: TechnicalEntry) => void
  onDelete: (entry: TechnicalEntry) => void
}) {
  const isLong = entry.answer.length > ANSWER_CLAMP_THRESHOLD

  return (
    <div className="nautical-card flex flex-col gap-2 rounded-[4px] border border-(--rule) p-4">
      <div className="flex items-start justify-between gap-4">
        <p className="font-medium">{entry.question}</p>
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
        {entry.answer}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => onView(entry)}
          className="self-start text-xs font-medium text-primary hover:underline"
        >
          View full answer
        </button>
      )}
      {entry.diagramUrl && (
        <button
          type="button"
          onClick={() => onView(entry)}
          className="flex items-center gap-1.5 self-start text-xs font-medium text-primary hover:underline"
        >
          <ImageIcon className="size-3.5" />
          View diagram
        </button>
      )}
      {entry.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {entry.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
