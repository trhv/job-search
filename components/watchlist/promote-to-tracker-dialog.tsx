'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  STAGES,
  type CompanySize,
  type ReferralSource,
  type Stage,
  type WorkMode,
} from '@/lib/tracker/types'
import { buildTrackerDraftFromWatchlist } from '@/lib/watchlist/promote'
import type { PromoteWatchlistInput, WatchlistEntry } from '@/lib/watchlist/types'

type FormState = {
  companyName: string
  roleTitle: string
  jobPostingUrl: string
  currentStage: Stage
  workMode: WorkMode | ''
  companySize: CompanySize | ''
  techStackInput: string
  referralSource: ReferralSource | ''
  notes: string
  removeFromWatchlist: boolean
}

function toFormState(entry: WatchlistEntry): FormState {
  const draft = buildTrackerDraftFromWatchlist(entry)
  return {
    companyName: draft.companyName,
    roleTitle: '',
    jobPostingUrl: draft.jobPostingUrl ?? '',
    currentStage: 'Applied',
    workMode: '',
    companySize: draft.companySize ?? '',
    techStackInput: '',
    referralSource: '',
    notes: draft.notes ?? '',
    removeFromWatchlist: true,
  }
}

function toPromoteInput(form: FormState): PromoteWatchlistInput {
  return {
    companyName: form.companyName.trim(),
    roleTitle: form.roleTitle.trim(),
    jobPostingUrl: form.jobPostingUrl.trim(),
    currentStage: form.currentStage,
    workMode: form.workMode || undefined,
    companySize: form.companySize || undefined,
    techStack: form.techStackInput
      .split(',')
      .map((tech) => tech.trim())
      .filter(Boolean),
    referralSource: form.referralSource || undefined,
    notes: form.notes.trim(),
    removeFromWatchlist: form.removeFromWatchlist,
  }
}

type FormProps = {
  entry: WatchlistEntry
  onCancel: () => void
  onPromote: (entry: WatchlistEntry, input: PromoteWatchlistInput) => Promise<void>
}

function PromoteToTrackerForm({ entry, onCancel, onPromote }: FormProps) {
  const [form, setForm] = useState<FormState>(() => toFormState(entry))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await onPromote(entry, toPromoteInput(form))
      onCancel()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to promote company to tracker.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="promote-companyName">Company name</Label>
          <Input
            id="promote-companyName"
            required
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="promote-roleTitle">Role title</Label>
          <Input
            id="promote-roleTitle"
            required
            autoFocus
            placeholder="Senior Software Engineer"
            value={form.roleTitle}
            onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="promote-jobPostingUrl">Job posting URL</Label>
        <Input
          id="promote-jobPostingUrl"
          type="url"
          placeholder="https://..."
          value={form.jobPostingUrl}
          onChange={(e) => setForm({ ...form, jobPostingUrl: e.target.value })}
        />
        {entry.careersUrl && form.jobPostingUrl === entry.careersUrl && (
          <p className="text-xs text-muted-foreground">
            Pre-filled from careers page — replace with the specific posting URL if you have it.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="promote-stage">Stage</Label>
          <Select
            value={form.currentStage}
            onValueChange={(value) =>
              setForm({ ...form, currentStage: (value ?? 'Applied') as Stage })
            }
          >
            <SelectTrigger id="promote-stage" className="w-full">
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
          <Label htmlFor="promote-workMode">Work mode</Label>
          <Select
            value={form.workMode}
            onValueChange={(value) =>
              setForm({ ...form, workMode: (value ?? '') as WorkMode | '' })
            }
          >
            <SelectTrigger id="promote-workMode" className="w-full">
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
          <Label htmlFor="promote-companySize">Company size</Label>
          <Select
            value={form.companySize}
            onValueChange={(value) =>
              setForm({ ...form, companySize: (value ?? '') as CompanySize | '' })
            }
          >
            <SelectTrigger id="promote-companySize" className="w-full">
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
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="promote-techStack">Tech stack</Label>
          <Input
            id="promote-techStack"
            placeholder="react, node, aws"
            value={form.techStackInput}
            onChange={(e) => setForm({ ...form, techStackInput: e.target.value })}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="promote-referralSource">Referral source</Label>
          <Select
            value={form.referralSource}
            onValueChange={(value) =>
              setForm({ ...form, referralSource: (value ?? '') as ReferralSource | '' })
            }
          >
            <SelectTrigger id="promote-referralSource" className="w-full">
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
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="promote-notes">Notes</Label>
        <Textarea
          id="promote-notes"
          rows={3}
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={form.removeFromWatchlist}
          onChange={(e) => setForm({ ...form, removeFromWatchlist: e.target.checked })}
          className="size-4 rounded border-border accent-primary"
        />
        <span>Remove from watchlist after promoting</span>
      </label>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          <Send className="size-3.5" />
          {submitting ? 'Promoting…' : 'Promote to Tracker'}
        </Button>
      </DialogFooter>
    </form>
  )
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  entry: WatchlistEntry | null
  onPromote: (entry: WatchlistEntry, input: PromoteWatchlistInput) => Promise<void>
}

export function PromoteToTrackerDialog({ open, onOpenChange, entry, onPromote }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Promote to Application Tracker</DialogTitle>
          <DialogDescription>
            Create an active application for{' '}
            <span className="font-medium text-foreground">{entry?.companyName}</span> in your
            pipeline.
          </DialogDescription>
        </DialogHeader>
        {open && entry && (
          <PromoteToTrackerForm
            key={entry.id}
            entry={entry}
            onCancel={() => onOpenChange(false)}
            onPromote={onPromote}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
