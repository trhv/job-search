'use client'

import { useCallback, useEffect, useState } from 'react'
import { CvPdfViewer } from '@/components/cv/cv-pdf-viewer'
import { CvSidebar } from '@/components/cv/cv-sidebar'
import type { CvFile } from '@/lib/cv/types'

export default function CvPage() {
  const [files, setFiles] = useState<CvFile[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      const res = await fetch('/api/cv', { cache: 'no-store' })
      if (res.ok) {
        const data: CvFile[] = await res.json()
        setFiles(data)
        setSelectedId((prev) => {
          if (prev && data.some((file) => file.id === prev)) {
            return prev
          }
          return data[0]?.id ?? null
        })
        setRefreshKey((k) => k + 1)
      }
    } catch {
      // Ignore transient fetch errors
    } finally {
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let ignore = false
    const load = async () => {
      try {
        const res = await fetch('/api/cv', { cache: 'no-store' })
        if (res.ok && !ignore) {
          const data: CvFile[] = await res.json()
          setFiles(data)
          setSelectedId((prev) => {
            if (prev && data.some((file) => file.id === prev)) {
              return prev
            }
            return data[0]?.id ?? null
          })
        }
      } catch {
        // Ignore transient fetch errors
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }
    void load()
    return () => {
      ignore = true
    }
  }, [])

  const selectedFile = files.find((file) => file.id === selectedId) ?? null

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden bg-background">
      <CvSidebar
        files={files}
        selectedId={selectedId}
        loading={loading}
        refreshing={refreshing}
        onSelect={setSelectedId}
        onRefresh={() => void handleRefresh()}
      />

      <CvPdfViewer
        file={selectedFile}
        loading={loading}
        refreshKey={refreshKey}
      />
    </div>
  )
}
