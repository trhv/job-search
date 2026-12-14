'use client'

import React, { useRef, useState } from 'react'
import { FileUp, Upload } from 'lucide-react'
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
import type { CreateMarkdownDocInput } from '@/lib/markdown/types'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (input: CreateMarkdownDocInput) => Promise<void>
}

export function UploadDialog({ open, onOpenChange, onSubmit }: Props) {
  const [title, setTitle] = useState('')
  const [filename, setFilename] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    setFilename(file.name)
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''))
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result
      if (typeof text === 'string') {
        setContent(text)
      }
    }
    reader.readAsText(file)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || (!title.trim() && !filename.trim())) return

    setSubmitting(true)
    try {
      await onSubmit({
        title: title.trim() || filename.trim(),
        filename: filename.trim() || undefined,
        content,
      })
      onOpenChange(false)
      setTitle('')
      setFilename('')
      setContent('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              <span>Import or Upload Markdown Document</span>
            </DialogTitle>
          </DialogHeader>

          {/* Drag & drop upload area */}
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-colors ${
              dragOver
                ? 'border-primary bg-primary/10'
                : 'border-border hover:border-muted-foreground/50 hover:bg-muted/30'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown,.txt"
              className="hidden"
              onChange={handleFileInputChange}
            />
            <FileUp className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm font-medium text-foreground">
              {filename ? `Selected: ${filename}` : 'Click to select or drag and drop a .md file'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Supports .md, .markdown, or .txt
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="doc-title">Document Title</Label>
            <Input
              id="doc-title"
              placeholder="e.g. My System Design Notes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="doc-content">Markdown Content</Label>
              {content && (
                <span className="text-xs text-muted-foreground">
                  {content.length.toLocaleString()} characters
                </span>
              )}
            </div>
            <Textarea
              id="doc-content"
              rows={8}
              placeholder="# Enter or paste markdown content here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="font-mono text-xs"
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting || !content.trim() || !title.trim()}
            >
              {submitting ? 'Saving...' : 'Save Document'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
