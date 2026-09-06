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
import type { BehavioralEntry, BehavioralEntryInput } from '@/lib/behavioral-qa/types'

type FormState = {
  question: string
  answer: string
  tagsInput: string
}

const EMPTY_FORM: FormState = {
  question: '',
  answer: '',
  tagsInput: '',
}

function toFormState(entry: BehavioralEntry): FormState {
  return {
    question: entry.question,
    answer: entry.answer,
    tagsInput: entry.tags.join(', '),
  }
}

function toInput(form: FormState): BehavioralEntryInput {
  return {
    question: form.question,
    answer: form.answer,
    tags: form.tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
  }
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry?: BehavioralEntry | null
  onSubmit: (input: BehavioralEntryInput) => Promise<void>
}

export function BehavioralFormDialog({ open, onOpenChange, entry, onSubmit }: Props) {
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
          <DialogTitle>{entry ? 'Edit question' : 'Add question'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="question">Question</Label>
            <Textarea
              id="question"
              required
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="answer">Answer</Label>
            <Textarea
              id="answer"
              required
              value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              placeholder="behavioral, system-design, orca-ai"
              value={form.tagsInput}
              onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {entry ? 'Save changes' : 'Add question'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
