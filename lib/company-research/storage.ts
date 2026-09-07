import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import type { CompanyResearch } from './types'

const DEFAULT_DATA_FILE = path.join(process.cwd(), 'data', 'company-research.json')

export async function readAll(filePath: string = DEFAULT_DATA_FILE): Promise<CompanyResearch[]> {
  try {
    const raw = await readFile(filePath, 'utf-8')
    return JSON.parse(raw) as CompanyResearch[]
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      await writeAll([], filePath)
      return []
    }
    throw error
  }
}

export async function writeAll(
  records: CompanyResearch[],
  filePath: string = DEFAULT_DATA_FILE,
): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true })
  await writeFile(filePath, JSON.stringify(records, null, 2), 'utf-8')
}
