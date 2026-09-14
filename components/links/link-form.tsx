'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { LinkEntryInput } from '@/lib/links/types'

type Props = {
  onSubmit: (input: LinkEntryInput) => Promise<void>
}

export function LinkForm({ onSubmit }: Props) {
  const [url, setUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim()) return
    setSubmitting(true)
    try {
      await onSubmit({ url: url.trim() })
      setUrl('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-8 flex gap-2">
      <Input
        type="url"
        required
        placeholder="https://..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="max-w-md"
      />
      <Button type="submit" disabled={submitting}>
        {submitting ? 'Saving…' : 'Save link'}
      </Button>
    </form>
  )
}
