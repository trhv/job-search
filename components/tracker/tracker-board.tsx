'use client'

import { DndContext, useDroppable, type DragEndEvent } from '@dnd-kit/core'
import { STAGES, type Stage, type TrackerEntry } from '@/lib/tracker/types'
import { TrackerCard } from './tracker-card'

function StageColumn({
  stage,
  entries,
  conversationCounts,
  onEdit,
  onDelete,
}: {
  stage: Stage
  entries: TrackerEntry[]
  conversationCounts: Record<string, number>
  onEdit: (entry: TrackerEntry) => void
  onDelete: (entry: TrackerEntry) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage })

  return (
    <div
      ref={setNodeRef}
      className={`nautical-card flex min-w-[240px] flex-1 flex-col gap-2 rounded-[4px] border border-(--rule) bg-muted/30 p-2.5 transition-colors ${isOver ? 'border-(--rule-strong) bg-muted/60' : ''}`}
    >
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-xs font-bold tracking-[0.08em] uppercase">{stage}</h2>
        <span className="text-xs text-muted-foreground">{entries.length}</span>
      </div>
      <div className="flex flex-col gap-2">
        {entries.map((entry) => (
          <TrackerCard
            key={entry.id}
            entry={entry}
            conversationCount={conversationCounts[entry.id] ?? 0}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  )
}

type Props = {
  entries: TrackerEntry[]
  conversationCounts?: Record<string, number>
  onEdit: (entry: TrackerEntry) => void
  onDelete: (entry: TrackerEntry) => void
  onMoveStage: (entry: TrackerEntry, stage: Stage) => void
}

export function TrackerBoard({
  entries,
  conversationCounts = {},
  onEdit,
  onDelete,
  onMoveStage,
}: Props) {
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over) return

    const stage = over.id as Stage
    const entry = entries.find((e) => e.id === active.id)
    if (entry && entry.currentStage !== stage) {
      onMoveStage(entry, stage)
    }
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {STAGES.map((stage) => (
          <StageColumn
            key={stage}
            stage={stage}
            entries={entries.filter((e) => e.currentStage === stage)}
            conversationCounts={conversationCounts}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </DndContext>
  )
}
