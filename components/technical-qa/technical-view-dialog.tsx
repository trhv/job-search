'use client'

import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { TechnicalEntry } from '@/lib/technical-qa/types'

type Props = {
  entry: TechnicalEntry | null
  onOpenChange: (open: boolean) => void
}

export function TechnicalViewDialog({ entry, onOpenChange }: Props) {
  return (
    <Dialog open={entry !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{entry?.question}</DialogTitle>
        </DialogHeader>
        <p className="whitespace-pre-wrap text-sm text-muted-foreground">{entry?.answer}</p>
        {entry?.diagramUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={entry.diagramUrl}
            alt="Diagram"
            className="max-h-96 w-full rounded-[4px] border border-(--rule) object-contain"
          />
        )}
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
