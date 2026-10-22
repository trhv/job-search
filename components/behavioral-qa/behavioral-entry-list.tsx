'use client'

import { Eye, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { BehavioralEntry } from '@/lib/behavioral-qa/types'
import { BehavioralViewDialog } from './behavioral-view-dialog'

const ANSWER_CLAMP_THRESHOLD = 240

type Props = {
  entries: BehavioralEntry[]
  onEdit: (entry: BehavioralEntry) => void
  onDelete: (entry: BehavioralEntry) => void
}

export function BehavioralEntryList({ entries, onEdit, onDelete }: Props) {
  const [viewingEntry, setViewingEntry] = useState<BehavioralEntry | null>(null)

  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No questions yet.</p>
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry, index) => (
        <BehavioralEntryRow
          key={entry.id}
          number={index + 1}
          entry={entry}
          onView={setViewingEntry}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
      <BehavioralViewDialog
        entry={viewingEntry}
        onOpenChange={(open) => !open && setViewingEntry(null)}
      />
    </div>
  )
}

function BehavioralEntryRow({
  number,
  entry,
  onView,
  onEdit,
  onDelete,
}: {
  number: number
  entry: BehavioralEntry
  onView: (entry: BehavioralEntry) => void
  onEdit: (entry: BehavioralEntry) => void
  onDelete: (entry: BehavioralEntry) => void
}) {
  const isLong = entry.answer.length > ANSWER_CLAMP_THRESHOLD

  return (
    <div className="nautical-card flex flex-col gap-2 rounded-[4px] border border-(--rule) p-4">
      <div className="flex items-start justify-between gap-4">
        <p className="font-medium">
          <span className="mr-2 text-muted-foreground tabular-nums">{number}.</span>
          {entry.question}
        </p>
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
