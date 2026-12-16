'use client'

import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Eye,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { MarkdownRenderer } from '@/components/markdown/markdown-renderer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { detectTextDirection } from '@/lib/text-direction'
import type { StageConversation } from '@/lib/tracker/conversations/types'

const COLLAPSE_CHAR_THRESHOLD = 600
const COLLAPSE_LINE_THRESHOLD = 10

function formatOccurredAt(value: string): string {
  try {
    // Handle YYYY-MM-DD cleanly without timezone shift
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
    const date = dateOnlyMatch
      ? new Date(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3]))
      : new Date(value)

    if (Number.isNaN(date.getTime())) return value

    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return value
  }
}

function isLongContent(content: string): boolean {
  if (content.length > COLLAPSE_CHAR_THRESHOLD) return true
  return content.split('\n').length > COLLAPSE_LINE_THRESHOLD
}

type Props = {
  conversation: StageConversation
  forceExpanded?: boolean
  onEdit: (conversation: StageConversation) => void
  onDelete: (conversation: StageConversation) => void
}

export function ConversationCard({
  conversation,
  forceExpanded = false,
  onEdit,
  onDelete,
}: Props) {
  const [expanded, setExpanded] = useState(false)
  const [rawMode, setRawMode] = useState(false)
  const [copied, setCopied] = useState(false)

  const long = isLongContent(conversation.content)
  const isCollapsed = long && !expanded && !forceExpanded
  const titleDir = detectTextDirection(conversation.title)
  const summaryDir = conversation.summary ? detectTextDirection(conversation.summary) : 'ltr'
  const contentDir = detectTextDirection(conversation.content)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(conversation.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <article className="nautical-card rounded-[4px] border border-(--rule) bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{conversation.stage}</Badge>
            <span className="font-mono text-xs text-muted-foreground">
              {formatOccurredAt(conversation.occurredAt)}
            </span>
            {conversation.participants && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="size-3" />
                {conversation.participants}
              </span>
            )}
          </div>
          <h3
            dir={titleDir}
            className="text-base font-semibold tracking-tight text-foreground"
          >
            {conversation.title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setRawMode((prev) => !prev)}
            title={rawMode ? 'Switch to formatted view' : 'Switch to raw text view'}
          >
            {rawMode ? (
              <>
                <Eye className="size-3.5" />
                Preview
              </>
            ) : (
              <>
                <Code2 className="size-3.5" />
                Raw
              </>
            )}
          </Button>
          <Button variant="ghost" size="sm" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="size-3.5 text-phosphor" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                Copy
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onEdit(conversation)}
            aria-label="Edit conversation"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onDelete(conversation)}
            aria-label="Delete conversation"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      {conversation.summary && (
        <div
          dir={summaryDir}
          className="mt-3 rounded-[4px] border border-border bg-muted/40 px-3.5 py-2.5 text-sm"
        >
          <p className="mb-1 text-[11px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
            Key takeaways
          </p>
          <p className="whitespace-pre-wrap text-foreground/90">{conversation.summary}</p>
        </div>
      )}

      <div className="relative mt-4">
        <div className={isCollapsed ? 'max-h-56 overflow-hidden' : undefined}>
          {rawMode ? (
            <pre
              dir={contentDir}
              className="overflow-x-auto rounded-[4px] bg-muted/30 p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground"
            >
              {conversation.content}
            </pre>
          ) : (
            <MarkdownRenderer
              content={conversation.content}
              dir={contentDir}
              preserveLineBreaks
              proseSize="sm"
            />
          )}
        </div>

        {isCollapsed && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card to-transparent" />
        )}
      </div>

      {long && !forceExpanded && (
        <div className="mt-3 flex justify-center border-t border-border/60 pt-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            {expanded ? (
              <>
                <ChevronUp className="size-3.5" />
                Collapse transcript
              </>
            ) : (
              <>
                <ChevronDown className="size-3.5" />
                Show full transcript
              </>
            )}
          </Button>
        </div>
      )}
    </article>
  )
}
