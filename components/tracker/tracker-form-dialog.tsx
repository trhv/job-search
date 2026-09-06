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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type {
  CompanySize,
  ReferralSource,
  TrackerEntry,
  TrackerEntryInput,
  WorkMode,
} from '@/lib/tracker/types'

type FormState = {
  companyName: string
  roleTitle: string
  jobPostingUrl: string
  workMode: WorkMode | ''
  companySize: CompanySize | ''
  techStackInput: string
  referralSource: ReferralSource | ''
  notes: string
}

const EMPTY_FORM: FormState = {
  companyName: '',
  roleTitle: '',
  jobPostingUrl: '',
  workMode: '',
  companySize: '',
  techStackInput: '',
  referralSource: '',
  notes: '',
}

function toFormState(entry: TrackerEntry): FormState {
  return {
    companyName: entry.companyName,
    roleTitle: entry.roleTitle,
    jobPostingUrl: entry.jobPostingUrl ?? '',
    workMode: entry.workMode ?? '',
    companySize: entry.companySize ?? '',
    techStackInput: entry.techStack.join(', '),
    referralSource: entry.referralSource ?? '',
    notes: entry.notes ?? '',
  }
}

function toInput(form: FormState): TrackerEntryInput {
  return {
    companyName: form.companyName,
    roleTitle: form.roleTitle,
    jobPostingUrl: form.jobPostingUrl || undefined,
    workMode: form.workMode || undefined,
    companySize: form.companySize || undefined,
    techStack: form.techStackInput
      .split(',')
      .map((tech) => tech.trim())
      .filter(Boolean),
    referralSource: form.referralSource || undefined,
    notes: form.notes || undefined,
  }
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry?: TrackerEntry | null
  onSubmit: (input: TrackerEntryInput) => Promise<void>
}

export function TrackerFormDialog({ open, onOpenChange, entry, onSubmit }: Props) {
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
          <DialogTitle>{entry ? 'Edit application' : 'Add application'}</DialogTitle>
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
            <Label htmlFor="roleTitle">Role title</Label>
            <Input
              id="roleTitle"
              required
              value={form.roleTitle}
              onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="jobPostingUrl">Job posting URL</Label>
            <Input
              id="jobPostingUrl"
              type="url"
              value={form.jobPostingUrl}
              onChange={(e) => setForm({ ...form, jobPostingUrl: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="workMode">Work mode</Label>
            <Select
              value={form.workMode}
              onValueChange={(value) => setForm({ ...form, workMode: value as WorkMode })}
            >
              <SelectTrigger id="workMode" className="w-full">
                <SelectValue placeholder="Unspecified" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="remote">Remote</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
                <SelectItem value="onsite">Onsite</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="companySize">Company size</Label>
            <Select
              value={form.companySize}
              onValueChange={(value) => setForm({ ...form, companySize: value as CompanySize })}
            >
              <SelectTrigger id="companySize" className="w-full">
                <SelectValue placeholder="Unspecified" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="startup">Startup</SelectItem>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="mid">Mid</SelectItem>
                <SelectItem value="large">Large</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="techStack">Tech stack</Label>
            <Input
              id="techStack"
              placeholder="react, node, aws"
              value={form.techStackInput}
              onChange={(e) => setForm({ ...form, techStackInput: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="referralSource">Referral source</Label>
            <Select
              value={form.referralSource}
              onValueChange={(value) =>
                setForm({ ...form, referralSource: value as ReferralSource })
              }
            >
              <SelectTrigger id="referralSource" className="w-full">
                <SelectValue placeholder="Unspecified" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="referral">Referral</SelectItem>
                <SelectItem value="linkedin">LinkedIn</SelectItem>
                <SelectItem value="company-site">Company site</SelectItem>
                <SelectItem value="recruiter-outreach">Recruiter outreach</SelectItem>
                <SelectItem value="job-board">Job board</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {entry ? 'Save changes' : 'Add application'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
