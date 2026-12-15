import { mkdir, readdir, readFile, stat } from 'fs/promises'
import path from 'path'
import type { CvFile, CvFileContent } from './types'

export const DEFAULT_CV_DIR = path.join(process.cwd(), 'data', 'cv')

export function resolveCvPath(
  relativePath: string,
  cvDir: string = DEFAULT_CV_DIR,
): string | null {
  if (!relativePath || relativePath.includes('\0')) {
    return null
  }
  if (path.isAbsolute(relativePath) || relativePath.startsWith('\\')) {
    return null
  }

  const segments = relativePath.split(/[\\/]+/)
  if (segments.length === 0) {
    return null
  }

  for (const segment of segments) {
    if (!segment || segment === '.' || segment === '..' || segment.startsWith('.')) {
      return null
    }
  }

  const normalized = path.join(...segments)
  if (!normalized.toLowerCase().endsWith('.pdf')) {
    return null
  }

  const resolvedBase = path.resolve(cvDir)
  const resolved = path.resolve(resolvedBase, normalized)
  if (!resolved.startsWith(resolvedBase + path.sep)) {
    return null
  }

  return resolved
}

export async function listCvFiles(
  cvDir: string = DEFAULT_CV_DIR,
): Promise<CvFile[]> {
  const resolvedBase = path.resolve(cvDir)
  await mkdir(/*turbopackIgnore: true*/ resolvedBase, { recursive: true })

  const files: CvFile[] = []

  async function scanDir(currentDir: string, relativeDir = ''): Promise<void> {
    try {
      const entries = await readdir(/*turbopackIgnore: true*/ currentDir, { withFileTypes: true })
      for (const entry of entries) {
        if (entry.name.startsWith('.')) {
          continue
        }

        const fullPath = path.join(currentDir, entry.name)
        const relPath = relativeDir ? `${relativeDir}/${entry.name}` : entry.name

        if (entry.isDirectory()) {
          await scanDir(fullPath, relPath)
        } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) {
          try {
            const stats = await stat(/*turbopackIgnore: true*/ fullPath)
            files.push({
              id: relPath,
              name: entry.name.replace(/\.pdf$/i, ''),
              filename: entry.name,
              relativePath: relPath,
              sizeBytes: stats.size,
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
  return files.sort((a, b) => a.relativePath.localeCompare(b.relativePath))
}

export async function readCvFile(
  relativePath: string,
  cvDir: string = DEFAULT_CV_DIR,
): Promise<CvFileContent | null> {
  const fullPath = resolveCvPath(relativePath, cvDir)
  if (!fullPath) {
    return null
  }

  try {
    const stats = await stat(/*turbopackIgnore: true*/ fullPath)
    if (!stats.isFile()) {
      return null
    }

    const buffer = await readFile(/*turbopackIgnore: true*/ fullPath)
    return {
      buffer,
      filename: path.basename(fullPath),
      sizeBytes: stats.size,
      updatedAt: stats.mtime.toISOString(),
    }
  } catch {
    return null
  }
}
