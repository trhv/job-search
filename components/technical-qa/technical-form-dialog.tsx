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
import type { TechnicalEntry, TechnicalEntryInput } from '@/lib/technical-qa/types'

type FormState = {
  question: string
  answer: string
  tagsInput: string
  diagramUrl: string
}

const EMPTY_FORM: FormState = {
  question: '',
  answer: '',
  tagsInput: '',
  diagramUrl: '',
}

function toFormState(entry: TechnicalEntry): FormState {
  return {
    question: entry.question,
    answer: entry.answer,
    tagsInput: entry.tags.join(', '),
    diagramUrl: entry.diagramUrl ?? '',
  }
}

function toInput(form: FormState): TechnicalEntryInput {
  return {
    question: form.question,
    answer: form.answer,
    tags: form.tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    diagramUrl: form.diagramUrl || undefined,
  }
}

async function uploadDiagram(file: File): Promise<string> {
  const body = new FormData()
  body.append('file', file)
  const res = await fetch('/api/technical-qa/upload', { method: 'POST', body })
  if (!res.ok) throw new Error('Diagram upload failed')
  const { url } = (await res.json()) as { url: string }
  return url
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry?: TechnicalEntry | null
  onSubmit: (input: TechnicalEntryInput) => Promise<void>
}

export function TechnicalFormDialog({ open, onOpenChange, entry, onSubmit }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(entry ? toFormState(entry) : EMPTY_FORM)
    }
  }, [open, entry])

  async function applyDiagram(file: File) {
    setUploading(true)
    try {
      const url = await uploadDiagram(file)
      setForm((prev) => ({ ...prev, diagramUrl: url }))
    } finally {
      setUploading(false)
    }
  }

  async function handleDiagramChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    await applyDiagram(file)
  }

  async function handleDiagramPaste(event: React.ClipboardEvent) {
    const item = Array.from(event.clipboardData.items).find((i) => i.type.startsWith('image/'))
    const file = item?.getAsFile()
    if (!file) return
    event.preventDefault()
    await applyDiagram(file)
  }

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
              placeholder="system-design, orca-ai"
              value={form.tagsInput}
              onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
            />
          </div>
          <div
            className="flex flex-col gap-1.5"
            onPaste={handleDiagramPaste}
            tabIndex={0}
          >
            <Label htmlFor="diagram">Diagram</Label>
            <Input
              id="diagram"
              type="file"
              accept="image/png,image/jpeg,image/gif,image/svg+xml,image/webp"
              onChange={handleDiagramChange}
              disabled={uploading}
            />
            <p className="text-xs text-muted-foreground">
              Or click here and paste (Ctrl+V) an image.
            </p>
            {uploading && <p className="text-xs text-muted-foreground">Uploading…</p>}
            {form.diagramUrl && !uploading && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.diagramUrl}
                alt="Diagram preview"
                className="mt-1 max-h-40 rounded-[4px] border border-(--rule) object-contain"
              />
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={submitting || uploading}>
              {entry ? 'Save changes' : 'Add question'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
