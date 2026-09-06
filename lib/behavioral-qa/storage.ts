import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import type { BehavioralEntry } from './types'

const DEFAULT_DATA_FILE = path.join(process.cwd(), 'data', 'behavioral-qa.json')

export async function readAll(filePath: string = DEFAULT_DATA_FILE): Promise<BehavioralEntry[]> {
  try {
    const raw = await readFile(filePath, 'utf-8')
    return JSON.parse(raw) as BehavioralEntry[]
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      await writeAll([], filePath)
      return []
    }
    throw error
  }
}

export async function writeAll(
  entries: BehavioralEntry[],
  filePath: string = DEFAULT_DATA_FILE,
): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true })
  await writeFile(filePath, JSON.stringify(entries, null, 2), 'utf-8')
}
