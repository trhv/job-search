'use client'

import { Eye, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { TipEntry } from '@/lib/tips/types'

const CONTENT_CLAMP_THRESHOLD = 240

type Props = {
  entries: TipEntry[]
  onEdit: (entry: TipEntry) => void
  onDelete: (entry: TipEntry) => void
}

export function TipEntryList({ entries, onEdit, onDelete }: Props) {
  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No tips yet.</p>
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry, index) => (
        <TipEntryRow
          key={entry.id}
          number={index + 1}
          entry={entry}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

function TipEntryRow({
  number,
  entry,
  onEdit,
  onDelete,
}: {
  number: number
  entry: TipEntry
  onEdit: (entry: TipEntry) => void
  onDelete: (entry: TipEntry) => void
}) {
  const isLong = entry.content.length > CONTENT_CLAMP_THRESHOLD

  return (
    <div className="nautical-card flex flex-col gap-2 rounded-[4px] border border-(--rule) p-4">
      <div className="flex items-start justify-between gap-4">
        <p className="font-medium">
          <span className="mr-2 text-muted-foreground tabular-nums">{number}.</span>
          <Link
            href={`/tips/${entry.id}`}
            className="transition-colors hover:text-primary hover:underline"
          >
            {entry.title}
          </Link>
        </p>
        <div className="flex shrink-0 gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="View"
            nativeButton={false}
            render={<Link href={`/tips/${entry.id}`} />}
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
      {entry.content && (
        <p
          className={`whitespace-pre-wrap text-sm text-muted-foreground ${
            isLong ? 'line-clamp-4' : ''
          }`}
        >
          {entry.content}
        </p>
      )}
      {isLong && (
        <Link
          href={`/tips/${entry.id}`}
          className="self-start text-xs font-medium text-primary hover:underline"
        >
          View full tip
        </Link>
      )}
      {entry.category && (
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline">{entry.category}</Badge>
        </div>
      )}
    </div>
  )
}
