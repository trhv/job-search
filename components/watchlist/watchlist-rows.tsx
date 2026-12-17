'use client'

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, Pencil, Send, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { WatchlistEntry } from '@/lib/watchlist/types'
import { CompanyLogo, LinkChip } from './watchlist-cards'

type RowProps = {
  entry: WatchlistEntry
  rank: number
  reorderDisabled?: boolean
  selectedTags?: string[]
  onTagClick?: (tag: string) => void
  onPromote: (entry: WatchlistEntry) => void
  onEdit: (entry: WatchlistEntry) => void
  onDelete: (entry: WatchlistEntry) => void
}

function WatchlistRow({
  entry,
  rank,
  reorderDisabled = false,
  selectedTags = [],
  onTagClick,
  onPromote,
  onEdit,
  onDelete,
}: RowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: entry.id, disabled: reorderDisabled })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'group flex items-center gap-3 rounded-[4px] border border-(--rule) bg-card px-3 py-2.5 text-foreground transition-colors hover:border-(--rule-strong)',
        isDragging && 'relative z-10 border-dashed opacity-70 shadow-(--hw-shadow)',
      )}
    >
      {!reorderDisabled && (
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing"
          aria-label={`Reorder ${entry.companyName}`}
        >
          <GripVertical className="size-4" />
        </button>
      )}
      <span className="w-6 shrink-0 text-right font-mono text-xs text-muted-foreground">{rank}</span>
      <CompanyLogo key={entry.logoUrl} companyName={entry.companyName} logoUrl={entry.logoUrl} />
      <span className="min-w-0 truncate font-bold tracking-[0.01em] uppercase">{entry.companyName}</span>
      {entry.tags && entry.tags.length > 0 && (
        <div className="hidden shrink-0 flex-wrap gap-1 sm:flex">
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
      <div className="hidden shrink-0 gap-1.5 md:flex">
        {entry.websiteUrl && <LinkChip href={entry.websiteUrl}>Website</LinkChip>}
        {entry.careersUrl && <LinkChip href={entry.careersUrl}>Careers</LinkChip>}
      </div>
      <span className="hidden min-w-0 flex-1 truncate text-sm text-muted-foreground md:block">
        {entry.whyInterested}
      </span>
      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPromote(entry)}
          aria-label={`Promote ${entry.companyName} to tracker`}
          className="h-7 gap-1 px-2 text-xs"
        >
          <Send className="size-3" />
          Promote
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
    </li>
  )
}

type Props = {
  entries: WatchlistEntry[]
  reorderDisabled?: boolean
  selectedTags?: string[]
  onTagClick?: (tag: string) => void
  onReorder: (entries: WatchlistEntry[]) => void
  onPromote: (entry: WatchlistEntry) => void
  onEdit: (entry: WatchlistEntry) => void
  onDelete: (entry: WatchlistEntry) => void
}

export function WatchlistRows({
  entries,
  reorderDisabled = false,
  selectedTags = [],
  onTagClick,
  onReorder,
  onPromote,
  onEdit,
  onDelete,
}: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (reorderDisabled || !over || active.id === over.id) return
    const from = entries.findIndex((entry) => entry.id === active.id)
    const to = entries.findIndex((entry) => entry.id === over.id)
    onReorder(arrayMove(entries, from, to))
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={entries.map((entry) => entry.id)} strategy={verticalListSortingStrategy}>
        <ol className="flex flex-col gap-1.5">
          {entries.map((entry, index) => (
            <WatchlistRow
              key={entry.id}
              entry={entry}
              rank={index + 1}
              reorderDisabled={reorderDisabled}
              selectedTags={selectedTags}
              onTagClick={onTagClick}
              onPromote={onPromote}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  )
}
