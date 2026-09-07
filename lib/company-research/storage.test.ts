import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readAll, writeAll } from './storage'
import type { CompanyResearch } from './types'

describe('company-research storage', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'company-research-test-'))
    filePath = path.join(dir, 'company-research.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('initializes an empty list when the file does not exist yet', async () => {
    const records = await readAll(filePath)
    expect(records).toEqual([])
  })

  it('round-trips records through write and read', async () => {
    const record: CompanyResearch = {
      companyName: 'Orca AI',
      notes: 'Maritime AI, computer vision for shipping safety.',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    await writeAll([record], filePath)
    const records = await readAll(filePath)
    expect(records).toEqual([record])
  })

  it('throws on malformed JSON instead of silently discarding data', async () => {
    await writeAll([], filePath)
    const { writeFile } = await import('fs/promises')
    await writeFile(filePath, 'not json', 'utf-8')
    await expect(readAll(filePath)).rejects.toThrow()
  })
})
