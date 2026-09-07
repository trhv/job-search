import { readAll, writeAll } from './storage'
import type { CompanyResearch } from './types'

export async function getByCompanyName(
  companyName: string,
  filePath?: string,
): Promise<CompanyResearch | null> {
  const records = await readAll(filePath)
  return records.find((record) => record.companyName === companyName) ?? null
}

export async function upsertResearch(
  companyName: string,
  notes: string,
  filePath?: string,
): Promise<CompanyResearch> {
  const records = await readAll(filePath)
  const index = records.findIndex((record) => record.companyName === companyName)
  const now = new Date().toISOString()

  if (index === -1) {
    const created: CompanyResearch = { companyName, notes, createdAt: now, updatedAt: now }
    records.push(created)
    await writeAll(records, filePath)
    return created
  }

  const updated: CompanyResearch = { ...records[index], notes, updatedAt: now }
  records[index] = updated
  await writeAll(records, filePath)
  return updated
}
