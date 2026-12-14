'use client'

import { useState } from 'react'
import { Check, Code2, Copy, Eye, FileText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { MarkdownDoc } from '@/lib/markdown/types'
import { MarkdownRenderer } from './markdown-renderer'

type Props = {
  document: MarkdownDoc | null
  loading?: boolean
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export function MarkdownViewer({ document, loading }: Props) {
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview')
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!document) return
    try {
      await navigator.clipboard.writeText(document.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full p-8 text-muted-foreground text-sm">
        <div className="flex flex-col items-center gap-2">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
          <span>Loading document...</span>
        </div>
      </div>
    )
  }

  if (!document) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full p-8 text-center text-muted-foreground">
        <FileText className="w-12 h-12 stroke-[1.2] text-muted-foreground/40 mb-3" />
        <h3 className="text-base font-semibold text-foreground mb-1">No Document Selected</h3>
        <p className="text-xs max-w-sm">
          Select a markdown file from the sidebar to read its rendered content or raw source, or upload a new one.
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-background">
      {/* Top action / metadata header */}
      <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-card shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-foreground truncate">
              {document.title}
            </h1>
            <Badge
              variant={document.source === 'workspace' ? 'outline' : 'secondary'}
              className="text-[10px] uppercase font-semibold"
            >
              {document.source === 'workspace' ? 'Workspace' : 'Uploaded'}
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
            <span>Size: {formatBytes(document.sizeBytes)}</span>
            <span>•</span>
            <span>Modified: {formatDate(document.updatedAt)}</span>
            {document.filename && document.filename !== document.title && (
              <>
                <span>•</span>
                <span className="font-mono text-[11px]">{document.filename}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode toggle */}
          <div className="flex items-center bg-muted rounded-lg p-0.5 border border-border">
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md transition-colors ${
                viewMode === 'preview'
                  ? 'bg-background text-foreground font-medium shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('raw')}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md transition-colors ${
                viewMode === 'raw'
                  ? 'bg-background text-foreground font-medium shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Raw</span>
            </button>
          </div>

          {/* Copy button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="h-8 gap-1.5 text-xs"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Raw</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main content body */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          {viewMode === 'preview' ? (
            <div className="bg-card border border-border rounded-xl p-6 md:p-8 shadow-xs">
              <MarkdownRenderer content={document.content} />
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-muted/30 overflow-hidden">
              <pre className="p-4 overflow-x-auto text-xs font-mono text-foreground whitespace-pre-wrap leading-relaxed">
                <code>{document.content}</code>
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
