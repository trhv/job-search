import { mkdir, mkdtemp, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  createDocument,
  deleteDocument,
  getDocumentById,
  listDocumentSummaries,
} from './service'

describe('markdown service', () => {
  let tempDir: string
  let storageFile: string
  let workspaceDir: string

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(tmpdir(), 'markdown-service-test-'))
    storageFile = path.join(tempDir, 'markdown-docs.json')
    workspaceDir = path.join(tempDir, 'workspace')

    await mkdir(workspaceDir, { recursive: true })
    await mkdir(path.join(workspaceDir, 'docs'), { recursive: true })

    // Create some sample workspace markdown files
    await writeFile(path.join(workspaceDir, 'README.md'), '# Workspace Readme\nWelcome!', 'utf-8')
    await writeFile(path.join(workspaceDir, 'docs', 'spec.md'), '# Spec\nSpecification details.', 'utf-8')
    await writeFile(path.join(workspaceDir, 'not-markdown.txt'), 'Text file', 'utf-8')
  })

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true })
  })

  it('lists workspace documents and stored uploaded documents', async () => {
    // Initially only workspace docs
    const initialList = await listDocumentSummaries(storageFile, workspaceDir)
    expect(initialList.length).toBe(2)
    const titles = initialList.map((d) => d.title)
    expect(titles).toContain('README.md')
    expect(titles).toContain('spec.md')
    expect(titles).not.toContain('not-markdown.txt')

    // Create an uploaded doc
    const created = await createDocument(
      {
        title: 'Custom Note',
        filename: 'custom.md',
        content: '# Custom Note\nSome content',
      },
      storageFile,
    )

    const updatedList = await listDocumentSummaries(storageFile, workspaceDir)
    expect(updatedList.length).toBe(3)
    const uploadedSummary = updatedList.find((d) => d.id === created.id)
    expect(uploadedSummary).toBeDefined()
    expect(uploadedSummary?.source).toBe('uploaded')
    expect(uploadedSummary?.title).toBe('Custom Note')
  })

  it('fetches content of workspace documents correctly', async () => {
    const doc = await getDocumentById('workspace:README.md', storageFile, workspaceDir)
    expect(doc).not.toBeNull()
    expect(doc?.title).toBe('README.md')
    expect(doc?.content).toBe('# Workspace Readme\nWelcome!')
    expect(doc?.source).toBe('workspace')
  })

  it('prevents path traversal when fetching workspace documents', async () => {
    // Attempting traversal with ../
    const traversal1 = await getDocumentById('workspace:../secret.md', storageFile, workspaceDir)
    expect(traversal1).toBeNull()

    // Attempting non-markdown file
    const nonMd = await getDocumentById('workspace:not-markdown.txt', storageFile, workspaceDir)
    expect(nonMd).toBeNull()

    // Non-existent file
    const nonExistent = await getDocumentById('workspace:docs/missing.md', storageFile, workspaceDir)
    expect(nonExistent).toBeNull()
  })

  it('creates and fetches uploaded documents', async () => {
    const content = '# Test Document\nLine 1\nLine 2'
    const doc = await createDocument(
      {
        title: 'Uploaded Resume',
        filename: 'resume.md',
        content,
      },
      storageFile,
    )

    expect(doc.id).toBeDefined()
    expect(doc.title).toBe('Uploaded Resume')
    expect(doc.source).toBe('uploaded')
    expect(doc.sizeBytes).toBe(Buffer.byteLength(content, 'utf-8'))
    expect(doc.createdAt).toBeDefined()

    const fetched = await getDocumentById(doc.id, storageFile, workspaceDir)
    expect(fetched).toEqual(doc)
  })

  it('deletes uploaded documents but rejects deleting workspace documents', async () => {
    const doc = await createDocument(
      {
        title: 'To Delete',
        content: 'content',
      },
      storageFile,
    )

    // Cannot delete workspace file
    const workspaceDelete = await deleteDocument('workspace:README.md', storageFile)
    expect(workspaceDelete).toBe(false)

    // Delete custom doc
    const deleted = await deleteDocument(doc.id, storageFile)
    expect(deleted).toBe(true)

    // Try deleting again
    const deleteAgain = await deleteDocument(doc.id, storageFile)
    expect(deleteAgain).toBe(false)

    // Ensure it cannot be fetched
    const fetched = await getDocumentById(doc.id, storageFile, workspaceDir)
    expect(fetched).toBeNull()
  })
})
