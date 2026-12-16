'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { isTagSelected } from '@/lib/tags'

type Props = {
  tags: string[]
  selectedTags: string[]
  onToggleTag: (tag: string) => void
  onClear: () => void
}

export function TagFilterBar({ tags, selectedTags, onToggleTag, onClear }: Props) {
  const displayedTags = Array.from(new Set([...tags, ...selectedTags])).sort()
  if (displayedTags.length === 0) return null

  return (
    <div className="mb-6 flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by tag">
      <span className="mr-1 text-xs font-medium text-muted-foreground">Filter by tag:</span>
      {displayedTags.map((tag) => {
        const active = isTagSelected(selectedTags, tag)
        return (
          <button
            key={tag}
            type="button"
            aria-pressed={active}
            onClick={() => onToggleTag(tag)}
            className="cursor-pointer"
          >
            <Badge variant={active ? 'default' : 'outline'}>{tag}</Badge>
          </button>
        )
      })}
      {selectedTags.length > 0 && (
        <Button variant="ghost" size="sm" onClick={onClear} className="h-6 px-2 text-xs">
          Clear
        </Button>
      )}
    </div>
  )
}
