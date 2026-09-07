'use client'

import { Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { InterviewRound } from '@/lib/interview-prep/types'

type Props = {
  rounds: InterviewRound[]
  onEdit: (round: InterviewRound) => void
  onDelete: (round: InterviewRound) => void
}

export function RoundList({ rounds, onEdit, onDelete }: Props) {
  if (rounds.length === 0) {
    return <p className="text-sm text-muted-foreground">No rounds logged yet.</p>
  }

  return (
    <div className="flex flex-col gap-2">
      {rounds.map((round) => (
        <div
          key={round.id}
          className="nautical-card flex items-start justify-between gap-4 rounded-[4px] border border-(--rule) bg-card p-3.5"
        >
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{round.roundType}</Badge>
              {round.label && <span className="text-sm font-medium">{round.label}</span>}
              {round.date && <span className="text-xs text-muted-foreground">{round.date}</span>}
            </div>
            {round.interviewerName && (
              <p className="text-sm text-muted-foreground">with {round.interviewerName}</p>
            )}
            {round.notes && (
              <p className="mt-1 text-sm whitespace-pre-wrap">{round.notes}</p>
            )}
            {round.retro && (
              <p className="mt-1 text-sm whitespace-pre-wrap text-muted-foreground">
                Retro: {round.retro}
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => onEdit(round)} aria-label="Edit">
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(round)}
              aria-label="Delete"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
