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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ROUND_TYPES, type InterviewRound, type RoundType } from '@/lib/interview-prep/types'

export type RoundFormInput = {
  roundType: RoundType
  label?: string
  date?: string
  interviewerName?: string
  notes?: string
  retro?: string
}

type FormState = {
  roundType: RoundType
  label: string
  date: string
  interviewerName: string
  notes: string
  retro: string
}

const EMPTY_FORM: FormState = {
  roundType: 'Phone Screen',
  label: '',
  date: '',
  interviewerName: '',
  notes: '',
  retro: '',
}

function toFormState(round: InterviewRound): FormState {
  return {
    roundType: round.roundType,
    label: round.label ?? '',
    date: round.date ?? '',
    interviewerName: round.interviewerName ?? '',
    notes: round.notes ?? '',
    retro: round.retro ?? '',
  }
}

function toInput(form: FormState): RoundFormInput {
  return {
    roundType: form.roundType,
    label: form.label || undefined,
    date: form.date || undefined,
    interviewerName: form.interviewerName || undefined,
    notes: form.notes || undefined,
    retro: form.retro || undefined,
  }
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  round?: InterviewRound | null
  onSubmit: (input: RoundFormInput) => Promise<void>
}

export function RoundFormDialog({ open, onOpenChange, round, onSubmit }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(round ? toFormState(round) : EMPTY_FORM)
    }
  }, [open, round])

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
          <DialogTitle>{round ? 'Edit round' : 'Add round'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="roundType">Round type</Label>
            <Select
              value={form.roundType}
              onValueChange={(value) => setForm({ ...form, roundType: value as RoundType })}
            >
              <SelectTrigger id="roundType" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROUND_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="label">Detail</Label>
            <Input
              id="label"
              placeholder="Systems design, with the eng manager, etc."
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="interviewerName">Interviewer</Label>
            <Input
              id="interviewerName"
              value={form.interviewerName}
              onChange={(e) => setForm({ ...form, interviewerName: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes">Prep notes</Label>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="retro">Retro</Label>
            <Textarea
              id="retro"
              placeholder="How did it go? What would you do differently?"
              value={form.retro}
              onChange={(e) => setForm({ ...form, retro: e.target.value })}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {round ? 'Save changes' : 'Add round'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
