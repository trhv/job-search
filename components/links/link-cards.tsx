'use client'

import { useState } from 'react'
import { ExternalLink, Pencil, RefreshCw, Tag, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { parseTagsInput } from '@/lib/links/tags'
import { isTagSelected } from '@/lib/tags'
import { cn } from '@/lib/utils'
import type { LinkEntry } from '@/lib/links/types'

export type LinksView = 'tiles' | 'rows'

type Props = {
  entries: LinkEntry[]
  view: LinksView
  selectedTags?: string[]
  onTagClick?: (tag: string) => void
  onRetry: (entry: LinkEntry) => void
  onDelete: (entry: LinkEntry) => void
  onUpdateTitle: (entry: LinkEntry, title: string) => void
  onUpdateTags: (entry: LinkEntry, tags: string[]) => void
}

export function LinkCards({
  entries,
  view,
  selectedTags = [],
  onTagClick,
  onRetry,
  onDelete,
  onUpdateTitle,
  onUpdateTags,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [editingTagsId, setEditingTagsId] = useState<string | null>(null)
  const [editTagsValue, setEditTagsValue] = useState('')

  function startEditing(entry: LinkEntry) {
    setEditingTagsId(null)
    setEditingId(entry.id)
    setEditValue(entry.title || '')
  }

  function saveEdit(entry: LinkEntry) {
    const title = editValue.trim()
    if (title) onUpdateTitle(entry, title)
    setEditingId(null)
  }

  function startEditingTags(entry: LinkEntry) {
    setEditingId(null)
    setEditingTagsId(entry.id)
    setEditTagsValue(entry.tags?.join(', ') ?? '')
  }

  function saveTagsEdit(entry: LinkEntry) {
    onUpdateTags(entry, parseTagsInput(editTagsValue))
    setEditingTagsId(null)
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1 rounded-2xl border border-dashed border-border py-16 text-center">
        <p className="text-sm font-medium text-foreground">
          {selectedTags.length > 0 ? 'No links match these tags' : 'No links yet'}
        </p>
        <p className="text-sm text-muted-foreground">
          {selectedTags.length > 0
            ? 'Try clearing or changing your tag filter.'
            : 'Save a useful link to see it here.'}
        </p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        view === 'tiles' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-3',
      )}
    >
      {entries.map((entry) => (
        <div
          key={entry.id}
          className={cn(
            'nautical-card group relative flex overflow-hidden rounded-[4px] border border-(--rule) bg-card text-foreground shadow-(--hw-shadow) transition-colors duration-150 hover:border-(--rule-strong)',
            view === 'tiles' ? 'flex-col' : 'flex-row items-stretch',
          )}
        >
          {entry.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={entry.imageUrl}
              alt=""
              className={cn(
                'object-cover',
                view === 'tiles' ? 'h-36 w-full' : 'h-auto w-28 shrink-0',
              )}
            />
          )}

          <div
            className={cn(
              'flex flex-1 flex-col px-[22px] pt-[18px] pb-5',
              view === 'rows' && 'justify-center py-3',
            )}
          >
            {editingId === entry.id ? (
              <div className="mb-1 flex gap-1">
                <Input
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit(entry)
                    if (e.key === 'Escape') setEditingId(null)
                  }}
                  className="h-7 text-sm"
                />
                <Button variant="ghost" size="icon-sm" onClick={() => saveEdit(entry)} aria-label="Save title">
                  ✓
                </Button>
              </div>
            ) : (
              <a
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-1 inline-flex items-center gap-1 text-base leading-snug font-bold tracking-[0.01em] hover:underline"
              >
                {entry.title || entry.url}
                <ExternalLink className="size-3.5 shrink-0" />
              </a>
            )}

            {entry.description && (
              <p
                className={cn(
                  'text-sm text-muted-foreground',
                  view === 'tiles' ? 'line-clamp-3' : 'line-clamp-2',
                )}
              >
                {entry.description}
              </p>
            )}

            {entry.fetchFailed && (
              <p className="mt-2 text-xs text-muted-foreground">Preview unavailable.</p>
            )}

            {editingTagsId === entry.id ? (
              <div className={cn('flex items-center gap-1', view === 'tiles' ? 'mt-2.5' : 'mt-1.5')}>
                <Input
                  autoFocus
                  placeholder="Tags (comma-separated)"
                  aria-label="Tags (comma-separated)"
                  value={editTagsValue}
                  onChange={(e) => setEditTagsValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveTagsEdit(entry)
                    if (e.key === 'Escape') setEditingTagsId(null)
                  }}
                  className="h-7 text-xs"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => saveTagsEdit(entry)}
                  aria-label="Save tags"
                >
                  ✓
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setEditingTagsId(null)}
                  aria-label="Cancel editing tags"
                >
                  ×
                </Button>
              </div>
            ) : (
              entry.tags &&
              entry.tags.length > 0 && (
                <div className={cn('flex flex-wrap gap-1.5', view === 'tiles' ? 'mt-2.5' : 'mt-1.5')}>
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
              )
            )}

            <div
              className={cn(
                'flex justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100',
                view === 'tiles' ? 'mt-auto pt-3' : 'mt-1',
              )}
            >
              {entry.fetchFailed && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onRetry(entry)}
                  aria-label="Retry fetch"
                >
                  <RefreshCw className="size-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => startEditingTags(entry)}
                aria-label="Edit tags"
              >
                <Tag className="size-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => startEditing(entry)}
                aria-label="Rename"
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onDelete(entry)}
                aria-label="Delete"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
