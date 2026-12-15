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
import type { WatchlistEntry, WatchlistEntryInput } from '@/lib/watchlist/types'

type FormState = {
  companyName: string
  websiteUrl: string
  careersUrl: string
  whyInterested: string
  notes: string
  tagsInput: string
}

const EMPTY_FORM: FormState = {
  companyName: '',
  websiteUrl: '',
  careersUrl: '',
  whyInterested: '',
  notes: '',
  tagsInput: '',
}

function toFormState(entry: WatchlistEntry): FormState {
  return {
    companyName: entry.companyName,
    websiteUrl: entry.websiteUrl ?? '',
    careersUrl: entry.careersUrl ?? '',
    whyInterested: entry.whyInterested ?? '',
    notes: entry.notes ?? '',
    tagsInput: entry.tags?.join(', ') ?? '',
  }
}

function toInput(form: FormState): WatchlistEntryInput {
  return {
    companyName: form.companyName,
    websiteUrl: form.websiteUrl,
    careersUrl: form.careersUrl,
    whyInterested: form.whyInterested,
    notes: form.notes,
    tags: form.tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
  }
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry?: WatchlistEntry | null
  onSubmit: (input: WatchlistEntryInput) => Promise<void>
}

export function WatchlistFormDialog({ open, onOpenChange, entry, onSubmit }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(entry ? toFormState(entry) : EMPTY_FORM)
    }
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
          <DialogTitle>{entry ? 'Edit company' : 'Add company'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="companyName">Company name</Label>
            <Input
              id="companyName"
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="websiteUrl">Website URL</Label>
            <Input
              id="websiteUrl"
              type="url"
              value={form.websiteUrl}
              onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="careersUrl">Careers page URL</Label>
            <Input
              id="careersUrl"
              type="url"
              value={form.careersUrl}
              onChange={(e) => setForm({ ...form, careersUrl: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="whyInterested">Why interested</Label>
            <Textarea
              id="whyInterested"
              value={form.whyInterested}
              onChange={(e) => setForm({ ...form, whyInterested: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              placeholder="startup, cybersecurity, ai"
              value={form.tagsInput}
              onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {entry ? 'Save changes' : 'Add company'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
