'use client'

import { useMemo, useState } from 'react'
import { FileCode, FileText, Plus, Search, Trash2, Upload } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { MarkdownDocSummary } from '@/lib/markdown/types'

type Props = {
  documents: MarkdownDocSummary[]
  selectedId: string | null
  onSelect: (id: string) => void
  onDelete: (id: string) => Promise<void>
  onOpenUpload: () => void
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export function DocumentSidebar({
  documents,
  selectedId,
  onSelect,
  onDelete,
  onOpenUpload,
}: Props) {
  const [filter, setFilter] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const filteredDocs = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return documents
    return documents.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        (doc.filename && doc.filename.toLowerCase().includes(q)),
    )
  }, [documents, filter])

  const workspaceDocs = useMemo(
    () => filteredDocs.filter((d) => d.source === 'workspace'),
    [filteredDocs],
  )
  const uploadedDocs = useMemo(
    () => filteredDocs.filter((d) => d.source === 'uploaded'),
    [filteredDocs],
  )

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this document?')) return
    setDeletingId(id)
    try {
      await onDelete(id)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="flex flex-col h-full bg-card border-r border-border w-80 shrink-0">
      {/* Top search & upload header */}
      <div className="p-3 border-b border-border space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-primary" />
            <span>Markdown Documents</span>
          </h2>
          <Button
            size="sm"
            onClick={onOpenUpload}
            className="h-8 gap-1 text-xs px-2.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Upload</span>
          </Button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search documents..."
            className="pl-8 h-8 text-xs bg-background"
          />
        </div>
      </div>

      {/* Document list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {/* Workspace files section */}
        <div>
          <div className="px-2 py-1 flex items-center justify-between text-xs font-medium text-muted-foreground uppercase tracking-wider">
            <span>Workspace Files</span>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
              {workspaceDocs.length}
            </Badge>
          </div>
          {workspaceDocs.length === 0 ? (
            <p className="px-2 py-2 text-xs text-muted-foreground italic">
              No matching workspace files
            </p>
          ) : (
            <div className="space-y-0.5 mt-1">
              {workspaceDocs.map((doc) => {
                const isSelected = doc.id === selectedId
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => onSelect(doc.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-md transition-colors flex items-start gap-2 text-xs group ${
                      isSelected
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-foreground hover:bg-muted/50'
                    }`}
                  >
                    <FileCode className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{doc.title}</div>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground">
                        <span>{formatBytes(doc.sizeBytes)}</span>
                        <span>•</span>
                        <span>{doc.id.replace('workspace:', '')}</span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Uploaded / Saved docs section */}
        <div>
          <div className="px-2 py-1 flex items-center justify-between text-xs font-medium text-muted-foreground uppercase tracking-wider">
            <span>Uploaded Library</span>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
              {uploadedDocs.length}
            </Badge>
          </div>
          {uploadedDocs.length === 0 ? (
            <div className="px-2 py-3 text-center border border-dashed border-border rounded-md mt-1">
              <Upload className="w-4 h-4 mx-auto text-muted-foreground mb-1" />
              <p className="text-xs text-muted-foreground">No custom documents yet</p>
              <button
                type="button"
                onClick={onOpenUpload}
                className="text-xs text-primary underline mt-1 hover:opacity-80"
              >
                Upload your first .md
              </button>
            </div>
          ) : (
            <div className="space-y-0.5 mt-1">
              {uploadedDocs.map((doc) => {
                const isSelected = doc.id === selectedId
                return (
                  <div
                    key={doc.id}
                    onClick={() => onSelect(doc.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-md transition-colors flex items-start justify-between gap-2 text-xs cursor-pointer group ${
                      isSelected
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-foreground hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex items-start gap-2 min-w-0 flex-1">
                      <FileText className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{doc.title}</div>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground">
                          <span>{formatBytes(doc.sizeBytes)}</span>
                          {doc.filename && (
                            <>
                              <span>•</span>
                              <span className="truncate">{doc.filename}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={deletingId === doc.id}
                      onClick={(e) => handleDelete(e, doc.id)}
                      title="Delete document"
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive hover:bg-destructive/10 rounded transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
