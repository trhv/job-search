import { execFileSync } from 'node:child_process'
import { cp, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT_DIR = process.cwd()
const DATA_DIR = path.join(ROOT_DIR, 'data')
const PUBLIC_STATIC_DIR = path.join(ROOT_DIR, 'public', 'static-data')
const PUBLIC_CV_DIR = path.join(PUBLIC_STATIC_DIR, 'cv')
const OUT_DIR = path.join(ROOT_DIR, 'out')
const NEXT_DIR = path.join(ROOT_DIR, '.next')
const API_DIR = path.join(ROOT_DIR, 'app', 'api')
const API_BACKUP_PARENT = path.join(ROOT_DIR, '.next-static-api-backup')
const API_BACKUP_DIR = path.join(API_BACKUP_PARENT, 'api')

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/job-search'

async function readJsonArray(filename) {
  try {
    const raw = await readFile(path.join(DATA_DIR, filename), 'utf-8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      return []
    }
    throw err
  }
}

function sortByCreatedAtDesc(items) {
  return [...items].sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))
}

function sortByCreatedAtAsc(items) {
  return [...items].sort((a, b) => String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? '')))
}

function sortConversationsChronologically(items) {
  return [...items].sort((a, b) => {
    const dateCompare = String(a.occurredAt ?? '').localeCompare(String(b.occurredAt ?? ''))
    if (dateCompare !== 0) return dateCompare
    return String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? ''))
  })
}

async function collectWorkspaceMarkdown() {
  const summaries = []
  const docs = {}

  async function scanDir(currentDir, relativeDir = '') {
    let entries
    try {
      entries = await readdir(currentDir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'data') {
        continue
      }
      const fullPath = path.join(currentDir, entry.name)
      const relPath = relativeDir ? `${relativeDir}/${entry.name}` : entry.name

      if (entry.isDirectory()) {
        if (relPath === 'docs' || relPath.startsWith('docs/')) {
          await scanDir(fullPath, relPath)
        }
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
        try {
          const [content, stats] = await Promise.all([readFile(fullPath, 'utf-8'), stat(fullPath)])
          const id = `workspace:${relPath}`
          const createdAt = stats.birthtime.toISOString() || stats.mtime.toISOString()
          const updatedAt = stats.mtime.toISOString()
          const summary = {
            id,
            title: entry.name,
            filename: entry.name,
            source: 'workspace',
            sizeBytes: stats.size,
            createdAt,
            updatedAt,
          }
          summaries.push(summary)
          docs[id] = { ...summary, content }
        } catch {
          // Skip unreadable files
        }
      }
    }
  }

  await scanDir(ROOT_DIR)
  summaries.sort((a, b) => a.title.localeCompare(b.title))
  return { summaries, docs }
}

async function collectAndCopyCvFiles() {
  const cvSourceDir = path.join(DATA_DIR, 'cv')
  const files = []

  async function scanDir(currentDir, relativeDir = '') {
    let entries
    try {
      entries = await readdir(currentDir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue
      const fullPath = path.join(currentDir, entry.name)
      const relPath = relativeDir ? `${relativeDir}/${entry.name}` : entry.name

      if (entry.isDirectory()) {
        await scanDir(fullPath, relPath)
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) {
        const stats = await stat(fullPath)
        const targetPath = path.join(PUBLIC_CV_DIR, relPath)
        await mkdir(path.dirname(targetPath), { recursive: true })
        await cp(fullPath, targetPath)
        files.push({
          id: relPath,
          name: entry.name.replace(/\.pdf$/i, ''),
          filename: entry.name,
          relativePath: relPath,
          sizeBytes: stats.size,
          updatedAt: stats.mtime.toISOString(),
        })
      }
    }
  }

  await scanDir(cvSourceDir)
  files.sort((a, b) => a.relativePath.localeCompare(b.relativePath))
  return files
}

async function generateStaticSnapshot() {
  await rm(PUBLIC_STATIC_DIR, { recursive: true, force: true })
  await mkdir(PUBLIC_STATIC_DIR, { recursive: true })

  const [
    trackerRaw,
    conversationsRaw,
    roundsRaw,
    companyResearch,
    watchlist,
    behavioralQaRaw,
    technicalQaRaw,
    tipsRaw,
    linksRaw,
    storedMarkdownDocs,
    workspaceMarkdown,
    cvFiles,
  ] = await Promise.all([
    readJsonArray('tracker.json'),
    readJsonArray('tracker-conversations.json'),
    readJsonArray('interview-prep-rounds.json'),
    readJsonArray('company-research.json'),
    readJsonArray('watchlist.json'),
    readJsonArray('behavioral-qa.json'),
    readJsonArray('technical-qa.json'),
    readJsonArray('tips.json'),
    readJsonArray('links.json'),
    readJsonArray('markdown-docs.json'),
    collectWorkspaceMarkdown(),
    collectAndCopyCvFiles(),
  ])

  const storedMarkdownSummaries = sortByCreatedAtDesc(storedMarkdownDocs).map(
    ({ id, title, filename, source, sizeBytes, createdAt, updatedAt }) => ({
      id,
      title,
      filename,
      source,
      sizeBytes,
      createdAt,
      updatedAt,
    }),
  )

  const markdownDocs = { ...workspaceMarkdown.docs }
  for (const doc of storedMarkdownDocs) {
    markdownDocs[doc.id] = doc
  }

  const technicalQa = sortByCreatedAtDesc(technicalQaRaw).map((entry) => {
    if (
      typeof entry.diagramUrl === 'string' &&
      entry.diagramUrl.startsWith('/') &&
      !entry.diagramUrl.startsWith(`${basePath}/`)
    ) {
      return { ...entry, diagramUrl: `${basePath}${entry.diagramUrl}` }
    }
    return entry
  })

  const snapshot = {
    generatedAt: new Date().toISOString(),
    tracker: sortByCreatedAtDesc(trackerRaw),
    trackerConversations: sortConversationsChronologically(conversationsRaw),
    interviewPrepRounds: sortByCreatedAtAsc(roundsRaw),
    companyResearch,
    watchlist,
    behavioralQa: sortByCreatedAtDesc(behavioralQaRaw),
    technicalQa,
    tips: sortByCreatedAtDesc(tipsRaw),
    links: sortByCreatedAtDesc(linksRaw),
    markdownSummaries: [...workspaceMarkdown.summaries, ...storedMarkdownSummaries],
    markdownDocs,
    cvFiles,
  }

  await writeFile(
    path.join(PUBLIC_STATIC_DIR, 'snapshot.json'),
    JSON.stringify(snapshot),
    'utf-8',
  )
}

let apiMoved = false

async function restoreApiAndCleanup() {
  if (apiMoved) {
    try {
      await rename(API_BACKUP_DIR, API_DIR)
      apiMoved = false
    } catch (err) {
      console.error('Failed to restore app/api from backup:', err)
    }
    await rm(API_BACKUP_PARENT, { recursive: true, force: true })
  }
  await rm(PUBLIC_STATIC_DIR, { recursive: true, force: true })
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    await restoreApiAndCleanup()
    process.exit(1)
  })
}

async function main() {
  console.log(`Building static GitHub Pages export (basePath="${basePath}")...`)
  await generateStaticSnapshot()

  // Remove .next cache so stale route types referencing app/api don't fail static export.
  await rm(NEXT_DIR, { recursive: true, force: true })
  await rm(OUT_DIR, { recursive: true, force: true })

  try {
    // Move app/api temporarily out of app/ because Next.js `output: 'export'` rejects dynamic route handlers.
    await rm(API_BACKUP_PARENT, { recursive: true, force: true })
    await mkdir(API_BACKUP_PARENT, { recursive: true })
    await rename(API_DIR, API_BACKUP_DIR)
    apiMoved = true

    const buildId = String(Date.now())

    execFileSync('pnpm', ['exec', 'next', 'build'], {
      cwd: ROOT_DIR,
      stdio: 'inherit',
      env: {
        ...process.env,
        NEXT_PUBLIC_STATIC_EXPORT: 'true',
        NEXT_PUBLIC_BASE_PATH: basePath,
        NEXT_PUBLIC_STATIC_BUILD_ID: buildId,
      },
    })

    // Add empty .nojekyll so GitHub Pages serves _next/ assets directly.
    await writeFile(path.join(OUT_DIR, '.nojekyll'), '')
    console.log('Static export complete -> out/ (with .nojekyll)')
  } finally {
    await restoreApiAndCleanup()
  }
}

main().catch(async (err) => {
  await restoreApiAndCleanup()
  console.error(err)
  process.exit(1)
})
