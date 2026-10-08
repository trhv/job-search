'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { TipEntry } from '@/lib/tips/types'

type Props = {
  entry: TipEntry | null
  onOpenChange: (open: boolean) => void
}

export function TipViewDialog({ entry, onOpenChange }: Props) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    if (!entry) return
    await navigator.clipboard.writeText(entry.content)
    setCopied(true)
  }

  return (
    <Dialog open={entry !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="flex items-start justify-between gap-4 pr-6">
            <DialogTitle>{entry?.title}</DialogTitle>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleCopy}
              aria-label="Copy content"
              className="shrink-0"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            </Button>
          </div>
        </DialogHeader>
        <p className="whitespace-pre-wrap text-sm text-muted-foreground">{entry?.content}</p>
        {entry?.category && (
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="outline">{entry.category}</Badge>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
