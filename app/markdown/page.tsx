'use client'

import { useCallback, useEffect, useState } from 'react'
import { DocumentSidebar } from '@/components/markdown/document-sidebar'
import { MarkdownViewer } from '@/components/markdown/markdown-viewer'
import { UploadDialog } from '@/components/markdown/upload-dialog'
import type { CreateMarkdownDocInput, MarkdownDoc, MarkdownDocSummary } from '@/lib/markdown/types'

export default function MarkdownPage() {
  const [summaries, setSummaries] = useState<MarkdownDocSummary[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [currentDoc, setCurrentDoc] = useState<MarkdownDoc | null>(null)
  const [loadingDoc, setLoadingDoc] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)

  const fetchSummaries = useCallback(async () => {
    try {
      const res = await fetch('/api/markdown')
      if (res.ok) {
        const data: MarkdownDocSummary[] = await res.json()
        setSummaries(data)
        return data
      }
    } catch {
      // Ignore
    }
    return []
  }, [])

  useEffect(() => {
    let ignore = false
    const load = async () => {
      try {
        const res = await fetch('/api/markdown')
        if (res.ok && !ignore) {
          const data: MarkdownDocSummary[] = await res.json()
          setSummaries(data)
          if (data.length > 0) {
            setSelectedId((prev) => prev ?? data[0].id)
          }
        }
      } catch {
        // Ignore
      }
    }
    void load()
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    let ignore = false
    const loadDoc = async () => {
      if (!selectedId) {
        setCurrentDoc(null)
        return
      }

      setLoadingDoc(true)
      try {
        const res = await fetch(`/api/markdown/${encodeURIComponent(selectedId)}`)
        if (res.ok && !ignore) {
          const doc: MarkdownDoc = await res.json()
          setCurrentDoc(doc)
        } else if (!ignore) {
          setCurrentDoc(null)
        }
      } catch {
        if (!ignore) setCurrentDoc(null)
      } finally {
        if (!ignore) setLoadingDoc(false)
      }
    }
    void loadDoc()
    return () => {
      ignore = true
    }
  }, [selectedId])

  const handleSelect = (id: string) => {
    setSelectedId(id)
  }

  const handleCreate = async (input: CreateMarkdownDocInput) => {
    const res = await fetch('/api/markdown', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })

    if (res.ok) {
      const newDoc: MarkdownDoc = await res.json()
      await fetchSummaries()
      setSelectedId(newDoc.id)
    }
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/markdown/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })

    if (res.ok) {
      const updatedSummaries = await fetchSummaries()
      if (selectedId === id) {
        setSelectedId(updatedSummaries[0]?.id || null)
      }
    }
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden bg-background">
      <DocumentSidebar
        documents={summaries}
        selectedId={selectedId}
        onSelect={handleSelect}
        onDelete={handleDelete}
        onOpenUpload={() => setUploadOpen(true)}
      />

      <MarkdownViewer
        document={currentDoc}
        loading={loadingDoc}
      />

      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onSubmit={handleCreate}
      />
    </div>
  )
}
