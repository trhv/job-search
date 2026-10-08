'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { TipEntry, TipEntryInput } from '@/lib/tips/types'

type FormState = { title: string; content: string; category: string }

const EMPTY_FORM: FormState = { title: '', content: '', category: '' }

function toFormState(entry: TipEntry): FormState {
  return { title: entry.title, content: entry.content, category: entry.category ?? '' }
}

function toInput(form: FormState): TipEntryInput {
  return {
    title: form.title.trim(),
    content: form.content.trim(),
    category: form.category.trim() || undefined,
  }
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry?: TipEntry | null
  onSubmit: (input: TipEntryInput) => Promise<void>
}

export function TipFormDialog({ open, onOpenChange, entry, onSubmit }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) setForm(entry ? toFormState(entry) : EMPTY_FORM)
  }, [open, entry])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    try {
      await onSubmit(toInput(form))
      onOpenChange(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{entry ? 'Edit tip' : 'Add tip'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              required
              rows={5}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              placeholder="e.g. negotiation, follow-up, elevator-pitch"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {entry ? 'Save changes' : 'Add tip'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
