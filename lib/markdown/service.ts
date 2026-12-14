import { randomUUID } from 'crypto'
import { readdir, readFile, stat } from 'fs/promises'
import path from 'path'
import { readAll, writeAll } from './storage'
import type { CreateMarkdownDocInput, MarkdownDoc, MarkdownDocSummary } from './types'

const DEFAULT_WORKSPACE_DIR = process.cwd()

// Scans safe markdown files in the project (root md files and docs/**)
export async function getWorkspaceMarkdownFiles(
  workspaceDir: string = DEFAULT_WORKSPACE_DIR,
): Promise<MarkdownDocSummary[]> {
  const summaries: MarkdownDocSummary[] = []
  const resolvedBase = path.resolve(workspaceDir)

  async function scanDir(currentDir: string, relativeDir = ''): Promise<void> {
    try {
      const entries = await readdir(currentDir, { withFileTypes: true })
      for (const entry of entries) {
        if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'data') {
          continue
        }
        const fullPath = path.join(currentDir, entry.name)
        const relPath = relativeDir ? `${relativeDir}/${entry.name}` : entry.name

        if (entry.isDirectory()) {
          // Only traverse into docs or subdirectories of docs
          if (relPath === 'docs' || relPath.startsWith('docs/')) {
            await scanDir(fullPath, relPath)
          }
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
          try {
            const stats = await stat(fullPath)
            summaries.push({
              id: `workspace:${relPath}`,
              title: entry.name,
              filename: entry.name,
              source: 'workspace',
              sizeBytes: stats.size,
              createdAt: stats.birthtime.toISOString() || stats.mtime.toISOString(),
              updatedAt: stats.mtime.toISOString(),
            })
          } catch {
            // Skip unreadable files
          }
        }
      }
    } catch {
      // Directory not accessible
    }
  }

  await scanDir(resolvedBase)
  return summaries.sort((a, b) => a.title.localeCompare(b.title))
}

function resolveWorkspacePath(id: string, workspaceDir: string): string | null {
  const relPath = id.slice('workspace:'.length)
  // Prevent path traversal
  const normalized = path.normalize(relPath)
  if (normalized.startsWith('..') || path.isAbsolute(normalized)) {
    return null
  }
  const resolved = path.resolve(workspaceDir, normalized)
  const resolvedBase = path.resolve(workspaceDir)
  if (!resolved.startsWith(resolvedBase)) {
    return null
  }
  if (!resolved.toLowerCase().endsWith('.md')) {
    return null
  }
  return resolved
}

export async function listDocumentSummaries(
  filePath?: string,
  workspaceDir: string = DEFAULT_WORKSPACE_DIR,
): Promise<MarkdownDocSummary[]> {
  const workspaceDocs = await getWorkspaceMarkdownFiles(workspaceDir)
  const storedDocs = await readAll(filePath)

  const storedSummaries: MarkdownDocSummary[] = storedDocs
    .map(({ id, title, filename, source, sizeBytes, createdAt, updatedAt }) => ({
      id,
      title,
      filename,
      source,
      sizeBytes,
      createdAt,
      updatedAt,
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return [...workspaceDocs, ...storedSummaries]
}

export async function getDocumentById(
  id: string,
  filePath?: string,
  workspaceDir: string = DEFAULT_WORKSPACE_DIR,
): Promise<MarkdownDoc | null> {
  if (id.startsWith('workspace:')) {
    const fullPath = resolveWorkspacePath(id, workspaceDir)
    if (!fullPath) return null

    try {
      const content = await readFile(/*turbopackIgnore: true*/ fullPath, 'utf-8')
      const stats = await stat(/*turbopackIgnore: true*/ fullPath)
      const filename = path.basename(fullPath)

      return {
        id,
        title: filename,
        filename,
        source: 'workspace',
        content,
        sizeBytes: stats.size,
        createdAt: stats.birthtime.toISOString() || stats.mtime.toISOString(),
        updatedAt: stats.mtime.toISOString(),
      }
    } catch {
      return null
    }
  }

  const storedDocs = await readAll(filePath)
  const doc = storedDocs.find((d) => d.id === id)
  return doc || null
}

export async function createDocument(
  input: CreateMarkdownDocInput,
  filePath?: string,
): Promise<MarkdownDoc> {
  const docs = await readAll(filePath)
  const now = new Date().toISOString()
  const content = input.content ?? ''
  const sizeBytes = Buffer.byteLength(content, 'utf-8')

  const doc: MarkdownDoc = {
    id: randomUUID(),
    title: input.title.trim() || input.filename || 'Untitled Document',
    filename: input.filename,
    source: 'uploaded',
    content,
    sizeBytes,
    createdAt: now,
    updatedAt: now,
  }

  docs.push(doc)
  await writeAll(docs, filePath)
  return doc
}

export async function deleteDocument(
  id: string,
  filePath?: string,
): Promise<boolean> {
  if (id.startsWith('workspace:')) {
    // Workspace files cannot be deleted via the app
    return false
  }

  const docs = await readAll(filePath)
  const index = docs.findIndex((d) => d.id === id)
  if (index === -1) return false

  docs.splice(index, 1)
  await writeAll(docs, filePath)
  return true
}
