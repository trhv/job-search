'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

type Props = {
  notes: string
  onSave: (notes: string) => Promise<void>
}

export function CompanyResearchCard({ notes, onSave }: Props) {
  const [value, setValue] = useState(notes)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setValue(notes)
  }, [notes])

  async function handleSave() {
    setSaving(true)
    try {
      await onSave(value)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Textarea
        rows={5}
        placeholder="Funding, news, culture — anything worth knowing before the interview."
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <Button
        size="sm"
        className="self-end"
        disabled={saving || value === notes}
        onClick={handleSave}
      >
        Save
      </Button>
    </div>
  )
}
