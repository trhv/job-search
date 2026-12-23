'use client'

import { Download, ExternalLink, FileText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import type { CvFile } from '@/lib/cv/types'

type Props = {
  file: CvFile | null
  loading: boolean
  refreshKey: number
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1)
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

const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true'
const STATIC_BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/job-search'
const STATIC_BUILD_ID = process.env.NEXT_PUBLIC_STATIC_BUILD_ID ?? ''

function buildPdfUrl(relativePath: string, params?: Record<string, string>): string {
  const encodedPath = relativePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
  if (IS_STATIC_EXPORT) {
    const query = STATIC_BUILD_ID ? `?v=${encodeURIComponent(STATIC_BUILD_ID)}` : ''
    return `${STATIC_BASE_PATH}/static-data/cv/${encodedPath}${query}`
  }
  const base = `/api/cv/${encodedPath}`
  if (!params) return base
  const query = new URLSearchParams(params).toString()
  return query ? `${base}?${query}` : base
}

export function CvPdfViewer({ file, loading, refreshKey }: Props) {
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full p-8 text-muted-foreground text-sm">
        <div className="flex flex-col items-center gap-2">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent" />
          <span>Loading CV PDFs...</span>
        </div>
      </div>
    )
  }

  if (!file) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-full p-8 text-center text-muted-foreground">
        <FileText className="w-12 h-12 stroke-[1.2] text-muted-foreground/40 mb-3" />
        <h3 className="text-base font-semibold text-foreground mb-1">No CV Selected</h3>
        <p className="text-xs max-w-sm leading-relaxed">
          Place your CV <code className="font-mono text-foreground">.pdf</code> files into{' '}
          <code className="font-mono text-foreground">data/cv/</code> and select one from the sidebar to view it here.
        </p>
      </div>
    )
  }

  const inlineUrl = buildPdfUrl(file.relativePath, {
    v: `${file.updatedAt}-${refreshKey}`,
  })
  const openTabUrl = buildPdfUrl(file.relativePath)
  const downloadUrl = buildPdfUrl(file.relativePath, { download: '1' })

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-background">
      {/* Top metadata & action bar */}
      <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-card shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-foreground truncate">{file.name}</h1>
            <Badge variant="outline" className="text-[10px] uppercase font-semibold">
              PDF
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
            <span>Size: {formatBytes(file.sizeBytes)}</span>
            <span>•</span>
            <span>Modified: {formatDate(file.updatedAt)}</span>
            <span>•</span>
            <span className="font-mono text-[11px] truncate">{file.relativePath}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={openTabUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
              className: 'h-8 gap-1.5 text-xs',
            })}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open in Tab</span>
          </a>
          <a
            href={downloadUrl}
            download={file.filename}
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
              className: 'h-8 gap-1.5 text-xs',
            })}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </a>
        </div>
      </div>

      {/* Native PDF viewer */}
      <div className="flex-1 min-h-0 bg-muted/20">
        <iframe
          key={`${file.id}:${refreshKey}`}
          src={inlineUrl}
          title={file.filename}
          className="w-full h-full border-0"
        />
      </div>
    </div>
  )
}
