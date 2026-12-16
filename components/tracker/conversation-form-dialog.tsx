'use client'

import { useState } from 'react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { StageConversation } from '@/lib/tracker/conversations/types'
import { STAGES, type Stage } from '@/lib/tracker/types'

export type ConversationFormValues = {
  stage: Stage
  title: string
  occurredAt: string
  participants?: string
  summary?: string
  content: string
}

type FormState = {
  stage: Stage
  title: string
  occurredAt: string
  participants: string
  summary: string
  content: string
}

function todayDateInput(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function makeEmptyForm(defaultStage: Stage): FormState {
  return {
    stage: defaultStage,
    title: '',
    occurredAt: todayDateInput(),
    participants: '',
    summary: '',
    content: '',
  }
}

function toFormState(conversation: StageConversation): FormState {
  return {
    stage: conversation.stage,
    title: conversation.title,
    occurredAt: conversation.occurredAt.slice(0, 10),
    participants: conversation.participants ?? '',
    summary: conversation.summary ?? '',
    content: conversation.content,
  }
}

type BodyProps = {
  defaultStage: Stage
  conversation?: StageConversation | null
  onCancel: () => void
  onSubmit: (values: ConversationFormValues) => Promise<void>
}

function ConversationFormBody({
  defaultStage,
  conversation,
  onCancel,
  onSubmit,
}: BodyProps) {
  const [form, setForm] = useState<FormState>(() =>
    conversation ? toFormState(conversation) : makeEmptyForm(defaultStage),
  )
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.title.trim() || !form.content.trim()) return

    setSubmitting(true)
    try {
      await onSubmit({
        stage: form.stage,
        title: form.title.trim(),
        occurredAt: form.occurredAt || todayDateInput(),
        participants: form.participants.trim() || undefined,
        summary: form.summary.trim() || undefined,
        content: form.content.trim(),
      })
      onCancel()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="convStage">Stage</Label>
          <Select
            value={form.stage}
            onValueChange={(value) => setForm({ ...form, stage: value as Stage })}
          >
            <SelectTrigger id="convStage" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STAGES.map((stage) => (
                <SelectItem key={stage} value={stage}>
                  {stage}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="convDate">Date</Label>
          <Input
            id="convDate"
            type="date"
            required
            value={form.occurredAt}
            onChange={(e) => setForm({ ...form, occurredAt: e.target.value })}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="convTitle">Title</Label>
        <Input
          id="convTitle"
          required
          placeholder="e.g., Recruiter phone screen, HM intro call, Offer negotiation"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="convParticipants">Participants (optional)</Label>
        <Input
          id="convParticipants"
          placeholder="e.g., Maya Levy (Recruiter), Alex Chen (Staff Eng)"
          value={form.participants}
          onChange={(e) => setForm({ ...form, participants: e.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="convSummary">Key takeaways (optional)</Label>
        <Textarea
          id="convSummary"
          rows={3}
          placeholder="Quick highlights, salary range, next steps, or red/green flags for easy scanning..."
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="convContent">Transcript / conversation notes</Label>
        <Textarea
          id="convContent"
          required
          rows={12}
          placeholder="Paste the call transcript, email thread, or structured notes here (Markdown & Hebrew/English supported)..."
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="font-mono text-xs leading-relaxed"
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" disabled={submitting} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={submitting || !form.title.trim() || !form.content.trim()}
        >
          {conversation ? 'Save changes' : 'Save conversation'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultStage: Stage
  conversation?: StageConversation | null
  onSubmit: (values: ConversationFormValues) => Promise<void>
}

export function ConversationFormDialog({
  open,
  onOpenChange,
  defaultStage,
  conversation,
  onSubmit,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {conversation ? 'Edit conversation / transcript' : 'Add conversation / transcript'}
          </DialogTitle>
        </DialogHeader>
        {open && (
          <ConversationFormBody
            key={conversation?.id ?? `new-${defaultStage}`}
            defaultStage={defaultStage}
            conversation={conversation}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
