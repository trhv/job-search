'use client'

import { Check, Copy, Pencil } from 'lucide-react'
import { useState } from 'react'
import { MarkdownRenderer } from '@/components/markdown/markdown-renderer'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { detectTextDirection } from '@/lib/text-direction'

type Props = {
  notes: string
  updatedAt?: string
  onSave: (notes: string) => Promise<void>
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return iso
  }
}

export function CompanyResearchCard({ notes, updatedAt, onSave }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)

  const currentValue = draft ?? notes
  const hasNotes = notes.trim().length > 0
  const showPreview = hasNotes && !editing

  async function handleSave() {
    setSaving(true)
    try {
      await onSave(currentValue)
      setDraft(null)
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  function handleCancel() {
    setDraft(null)
    setEditing(false)
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(notes)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  if (showPreview) {
    return (
      <div className="nautical-card rounded-[4px] border border-(--rule) bg-card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <span className="text-xs text-muted-foreground">
            {updatedAt ? `Updated ${formatDate(updatedAt)}` : 'Company prep brief'}
          </span>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="size-3.5 text-phosphor" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  Copy
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDraft(notes)
                setEditing(true)
              }}
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
          </div>
        </div>
        <MarkdownRenderer content={notes} dir={detectTextDirection(notes)} proseSize="sm" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <Textarea
        rows={hasNotes ? 16 : 5}
        placeholder="Funding, news, culture — type notes manually or run the company-prep skill to generate a pre-call brief."
        value={currentValue}
        onChange={(e) => setDraft(e.target.value)}
      />
      <div className="flex items-center justify-end gap-2">
        {hasNotes && (
          <Button variant="outline" size="sm" disabled={saving} onClick={handleCancel}>
            Cancel
          </Button>
        )}
        <Button size="sm" disabled={saving || currentValue === notes} onClick={handleSave}>
          Save
        </Button>
      </div>
    </div>
  )
}
