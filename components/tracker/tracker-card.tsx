'use client'

import { useDraggable } from '@dnd-kit/core'
import { ExternalLink, History, MessageSquareText, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { TrackerEntry } from '@/lib/tracker/types'

type Props = {
  entry: TrackerEntry
  conversationCount?: number
  onEdit: (entry: TrackerEntry) => void
  onDelete: (entry: TrackerEntry) => void
}

export function TrackerCard({ entry, conversationCount = 0, onEdit, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: entry.id,
  })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`nautical-card group relative rounded-[4px] border border-(--rule) bg-card px-3.5 py-3 text-foreground shadow-(--hw-shadow) transition-colors duration-150 hover:border-(--rule-strong) ${isDragging ? 'z-10 opacity-60' : ''}`}
    >
      <h3 className="text-sm leading-tight font-bold tracking-[0.01em]">{entry.companyName}</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">{entry.roleTitle}</p>

      {entry.techStack.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {entry.techStack.map((tech) => (
            <Badge key={tech} variant="secondary">
              {tech}
            </Badge>
          ))}
        </div>
      )}

      {entry.jobPostingUrl && (
        <a
          href={entry.jobPostingUrl}
          target="_blank"
          rel="noopener noreferrer"
          onPointerDown={(e) => e.stopPropagation()}
          className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          Posting <ExternalLink className="size-3" />
        </a>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Link
            href={`/interview-prep/${entry.id}`}
            aria-label="Interview prep"
            onPointerDown={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <MessageSquareText className="size-3.5 shrink-0" />
            Prep
          </Link>
          <Link
            href={`/tracker/${entry.id}`}
            aria-label="Stage conversation history"
            onPointerDown={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <History className="size-3.5 shrink-0" />
            {conversationCount > 0 ? `History (${conversationCount})` : 'History'}
          </Link>
        </div>
        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <Button
            variant="ghost"
            size="icon-sm"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onEdit(entry)}
            aria-label="Edit"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onDelete(entry)}
            aria-label="Delete"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
