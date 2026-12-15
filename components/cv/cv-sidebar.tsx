'use client'

import { useMemo, useState } from 'react'
import { FileText, FolderOpen, RefreshCw, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { CvFile } from '@/lib/cv/types'

type Props = {
  files: CvFile[]
  selectedId: string | null
  loading: boolean
  refreshing: boolean
  onSelect: (id: string) => void
  onRefresh: () => void
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1)
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export function CvSidebar({
  files,
  selectedId,
  loading,
  refreshing,
  onSelect,
  onRefresh,
}: Props) {
  const [filter, setFilter] = useState('')

  const filteredFiles = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return files
    return files.filter(
      (file) =>
        file.name.toLowerCase().includes(q) ||
        file.filename.toLowerCase().includes(q) ||
        file.relativePath.toLowerCase().includes(q),
    )
  }, [files, filter])

  return (
    <div className="flex flex-col h-full bg-card border-r border-border w-80 shrink-0">
      {/* Header & search */}
      <div className="p-3 border-b border-border space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-primary" />
            <span>CV PDFs</span>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 ml-1">
              {files.length}
            </Badge>
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={refreshing}
            className="h-8 gap-1.5 text-xs px-2.5"
            title="Refresh PDF list from data/cv/"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search PDFs..."
            className="pl-8 h-8 text-xs bg-background"
          />
        </div>
      </div>

      {/* File list */}
      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <p className="px-2 py-4 text-xs text-muted-foreground text-center">
            Scanning <code className="font-mono">data/cv/</code>...
          </p>
        ) : files.length === 0 ? (
          <div className="px-3 py-5 text-center border border-dashed border-border rounded-md mt-1">
            <FolderOpen className="w-5 h-5 mx-auto text-muted-foreground mb-1.5" />
            <p className="text-xs font-medium text-foreground">No PDF files found</p>
            <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
              Add <code className="font-mono text-foreground">.pdf</code> files to{' '}
              <code className="font-mono text-foreground">data/cv/</code> and click Refresh.
            </p>
          </div>
        ) : filteredFiles.length === 0 ? (
          <p className="px-2 py-4 text-xs text-muted-foreground italic text-center">
            No matching PDFs
          </p>
        ) : (
          <div className="space-y-0.5">
            {filteredFiles.map((file) => {
              const isSelected = file.id === selectedId
              const hasSubdir = file.relativePath.includes('/')
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => onSelect(file.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-md transition-colors flex items-start gap-2 text-xs ${
                    isSelected
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-foreground hover:bg-muted/50'
                  }`}
                >
                  <FileText
                    className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                      isSelected ? 'text-primary' : 'text-muted-foreground'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{file.name}</div>
                    <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground">
                      <span className="shrink-0">{formatBytes(file.sizeBytes)}</span>
                      <span>•</span>
                      <span className="truncate font-mono">
                        {hasSubdir ? file.relativePath : file.filename}
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer folder hint */}
      <div className="px-3 py-2 border-t border-border text-[11px] text-muted-foreground flex items-center justify-between">
        <span>Folder</span>
        <code className="font-mono text-foreground/80">data/cv/</code>
      </div>
    </div>
  )
}
