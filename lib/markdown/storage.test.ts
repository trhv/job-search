import { mkdtemp, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readAll, writeAll } from './storage'
import type { MarkdownDoc } from './types'

describe('markdown storage', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'markdown-test-'))
    filePath = path.join(dir, 'markdown-docs.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('initializes an empty list when the file does not exist yet', async () => {
    const entries = await readAll(filePath)
    expect(entries).toEqual([])
  })

  it('round-trips documents through write and read', async () => {
    const doc: MarkdownDoc = {
      id: 'doc-1',
      title: 'My Notes',
      filename: 'notes.md',
      source: 'uploaded',
      content: '# Hello World\nThis is a note.',
      sizeBytes: 31,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    await writeAll([doc], filePath)
    const entries = await readAll(filePath)
    expect(entries).toEqual([doc])
  })

  it('throws on malformed JSON instead of silently discarding data', async () => {
    await writeAll([], filePath)
    await writeFile(filePath, 'not json', 'utf-8')
    await expect(readAll(filePath)).rejects.toThrow()
  })
})
