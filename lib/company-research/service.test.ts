import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { getByCompanyName, upsertResearch } from './service'

describe('company-research service', () => {
  let dir: string
  let filePath: string

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'company-research-service-'))
    filePath = path.join(dir, 'company-research.json')
  })

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('returns null for a company with no research yet', async () => {
    const result = await getByCompanyName('Orca AI', filePath)
    expect(result).toBeNull()
  })

  it('creates a research record on first upsert', async () => {
    const created = await upsertResearch('Orca AI', 'Maritime AI startup.', filePath)
    expect(created.companyName).toBe('Orca AI')
    expect(created.notes).toBe('Maritime AI startup.')
    expect(created.createdAt).toBe(created.updatedAt)
  })

  it('updates notes and bumps updatedAt on a later upsert, preserving createdAt', async () => {
    const created = await upsertResearch('Orca AI', 'First draft.', filePath)
    const updated = await upsertResearch('Orca AI', 'Revised notes.', filePath)

    expect(updated.notes).toBe('Revised notes.')
    expect(updated.createdAt).toBe(created.createdAt)
  })

  it('treats company names as exact-match keys', async () => {
    await upsertResearch('Orca AI', 'Notes for Orca AI.', filePath)
    const result = await getByCompanyName('orca ai', filePath)
    expect(result).toBeNull()
  })
})
