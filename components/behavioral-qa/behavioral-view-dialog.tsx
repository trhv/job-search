'use client'

import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { BehavioralEntry } from '@/lib/behavioral-qa/types'

type Props = {
  entry: BehavioralEntry | null
  onOpenChange: (open: boolean) => void
}

export function BehavioralViewDialog({ entry, onOpenChange }: Props) {
  return (
    <Dialog open={entry !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{entry?.question}</DialogTitle>
        </DialogHeader>
        <p className="whitespace-pre-wrap text-sm text-muted-foreground">{entry?.answer}</p>
        {entry && entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {entry.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
