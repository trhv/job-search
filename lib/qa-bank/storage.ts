import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import type { QAEntry } from './types'

const DEFAULT_DATA_FILE = path.join(process.cwd(), 'data', 'qa-bank.json')

export async function readAll(filePath: string = DEFAULT_DATA_FILE): Promise<QAEntry[]> {
  try {
    const raw = await readFile(filePath, 'utf-8')
    return JSON.parse(raw) as QAEntry[]
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      await writeAll([], filePath)
      return []
    }
    throw error
  }
}

export async function writeAll(
  entries: QAEntry[],
  filePath: string = DEFAULT_DATA_FILE,
): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true })
  await writeFile(filePath, JSON.stringify(entries, null, 2), 'utf-8')
}
