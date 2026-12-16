'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { parseTagsInput } from '@/lib/links/tags'
import type { LinkEntryInput } from '@/lib/links/types'

type Props = {
  onSubmit: (input: LinkEntryInput) => Promise<void>
}

export function LinkForm({ onSubmit }: Props) {
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim()) return
    setSubmitting(true)
    try {
      const tags = parseTagsInput(tagsInput)
      await onSubmit({
        url: url.trim(),
        title: title.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
      })
      setUrl('')
      setTitle('')
      setTagsInput('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-8 flex flex-wrap gap-2">
      <Input
        type="url"
        required
        placeholder="https://..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="max-w-md"
      />
      <Input
        placeholder="Title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="max-w-xs"
      />
      <Input
        placeholder="Tags (comma-separated)"
        aria-label="Tags (comma-separated)"
        value={tagsInput}
        onChange={(e) => setTagsInput(e.target.value)}
        className="max-w-xs"
      />
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Saving…' : 'Save link'}
      </Button>
    </form>
  )
}
