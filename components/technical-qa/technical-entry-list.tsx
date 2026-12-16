'use client'

import { Eye, ImageIcon, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { isTagSelected } from '@/lib/tags'
import type { TechnicalEntry } from '@/lib/technical-qa/types'

const ANSWER_CLAMP_THRESHOLD = 240

type Props = {
  entries: TechnicalEntry[]
  selectedTags?: string[]
  onTagClick?: (tag: string) => void
  onEdit: (entry: TechnicalEntry) => void
  onDelete: (entry: TechnicalEntry) => void
}

export function TechnicalEntryList({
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
      {entries.map((entry) => (
        <TechnicalEntryRow
          key={entry.id}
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

function TechnicalEntryRow({
  entry,
  selectedTags,
  onTagClick,
  onEdit,
  onDelete,
}: {
  entry: TechnicalEntry
  selectedTags: string[]
  onTagClick?: (tag: string) => void
  onEdit: (entry: TechnicalEntry) => void
  onDelete: (entry: TechnicalEntry) => void
}) {
  const isLong = entry.answer.length > ANSWER_CLAMP_THRESHOLD

  return (
    <div className="nautical-card flex flex-col gap-2 rounded-[4px] border border-(--rule) p-4">
      <div className="flex items-start justify-between gap-4">
        <p className="font-medium">{entry.question}</p>
        <div className="flex shrink-0 gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="View"
            nativeButton={false}
            render={<Link href={`/technical-qa/${entry.id}`} />}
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
      <p
        className={`whitespace-pre-wrap text-sm text-muted-foreground ${
          isLong ? 'line-clamp-4' : ''
        }`}
      >
        {entry.answer}
      </p>
      {isLong && (
        <Link
          href={`/technical-qa/${entry.id}`}
          className="self-start text-xs font-medium text-primary hover:underline"
        >
          View full answer
        </Link>
      )}
      {entry.diagramUrl && (
        <Link
          href={`/technical-qa/${entry.id}`}
          className="flex items-center gap-1.5 self-start text-xs font-medium text-primary hover:underline"
        >
          <ImageIcon className="size-3.5" />
          View diagram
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
