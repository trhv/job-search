'use client'

import { Eye, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { BehavioralEntry } from '@/lib/behavioral-qa/types'
import { isTagSelected } from '@/lib/tags'

const ANSWER_CLAMP_THRESHOLD = 240

type Props = {
  entries: BehavioralEntry[]
  selectedTags?: string[]
  onTagClick?: (tag: string) => void
  onEdit: (entry: BehavioralEntry) => void
  onDelete: (entry: BehavioralEntry) => void
}

export function BehavioralEntryList({
  entries,
  selectedTags = [],
  onTagClick,
  onEdit,
  onDelete,
}: Props) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {selectedTags.length > 0 ? 'No questions match these tags.' : 'No questions yet.'}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry, index) => (
        <BehavioralEntryRow
          key={entry.id}
          number={index + 1}
          entry={entry}
          selectedTags={selectedTags}
          onTagClick={onTagClick}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

function BehavioralEntryRow({
  number,
  entry,
  selectedTags,
  onTagClick,
  onEdit,
  onDelete,
}: {
  number: number
  entry: BehavioralEntry
  selectedTags: string[]
  onTagClick?: (tag: string) => void
  onEdit: (entry: BehavioralEntry) => void
  onDelete: (entry: BehavioralEntry) => void
}) {
  const isLong = entry.answer.length > ANSWER_CLAMP_THRESHOLD

  return (
    <div className="nautical-card flex flex-col gap-2 rounded-[4px] border border-(--rule) p-4">
      <div className="flex items-start justify-between gap-4">
        <p className="font-medium">
          <span className="mr-2 text-muted-foreground tabular-nums">{number}.</span>
          <Link
            href={`/behavioral-qa/${entry.id}`}
            className="transition-colors hover:text-primary hover:underline"
          >
            {entry.question}
          </Link>
        </p>
        <div className="flex shrink-0 gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="View"
            nativeButton={false}
            render={<Link href={`/behavioral-qa/${entry.id}`} />}
          >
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
      {entry.answer && (
        <p
          className={`whitespace-pre-wrap text-sm text-muted-foreground ${
            isLong ? 'line-clamp-4' : ''
          }`}
        >
          {entry.answer}
        </p>
      )}
      {isLong && (
        <Link
          href={`/behavioral-qa/${entry.id}`}
          className="self-start text-xs font-medium text-primary hover:underline"
        >
          View full answer
        </Link>
      )}
      {entry.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {entry.tags.map((tag) => {
            const active = isTagSelected(selectedTags, tag)
            return onTagClick ? (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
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
    </div>
  )
}
