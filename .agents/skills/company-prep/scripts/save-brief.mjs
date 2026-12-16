#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const MY_NOTES_HEADING_RE = /^##\s+My Notes\s*$/im
const GENERATED_BRIEF_SNAPSHOT_RE = /^##\s+Snapshot\s*$/im
const GENERATED_BRIEF_SECONDARY_RE =
  /^##\s+(Ready-to-Say Answers|What's Actually Hard Technically)\s*$/im

/**
 * Merge a newly generated Markdown brief with any existing notes for a company,
 * preserving user-written notes verbatim under a `## My Notes` section at the bottom.
 */
export function mergeCompanyBrief(existingNotes, generatedBrief) {
  const cleanBrief = (generatedBrief ?? '').trim()
  const existing = (existingNotes ?? '').trim()

  if (!existing) {
    return cleanBrief
  }

  let preservedMyNotes = ''
  const headingMatch = MY_NOTES_HEADING_RE.exec(existing)

  if (headingMatch) {
    preservedMyNotes = existing.slice(headingMatch.index + headingMatch[0].length).trim()
  } else {
    const looksLikeGeneratedBrief =
      GENERATED_BRIEF_SNAPSHOT_RE.test(existing) && GENERATED_BRIEF_SECONDARY_RE.test(existing)
    if (!looksLikeGeneratedBrief) {
      preservedMyNotes = existing
    }
  }

  if (!preservedMyNotes) {
    return cleanBrief
  }

  if (!cleanBrief) {
    return `## My Notes\n\n${preservedMyNotes}`
  }

  return `${cleanBrief}\n\n## My Notes\n\n${preservedMyNotes}`
}

async function readJsonArray(filePath) {
  try {
    const raw = await readFile(filePath, 'utf-8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return []
    }
    throw error
  }
}

export async function resolveCompanyContext(requestedName, dataDir) {
  const trimmed = requestedName.trim()
  const lower = trimmed.toLowerCase()

  const trackerEntries = await readJsonArray(path.join(dataDir, 'tracker.json'))
  const exactTracker = trackerEntries.filter((e) => e.companyName === trimmed)
  const ciTracker =
    exactTracker.length > 0
      ? exactTracker
      : trackerEntries.filter(
          (e) => typeof e.companyName === 'string' && e.companyName.toLowerCase() === lower,
        )

  if (ciTracker.length > 0) {
    return {
      companyName: ciTracker[0].companyName,
      matchedTrackerEntries: ciTracker.map((e) => ({
        id: e.id,
        roleTitle: e.roleTitle,
        path: `/interview-prep/${e.id}`,
      })),
    }
  }

  const watchlistEntries = await readJsonArray(path.join(dataDir, 'watchlist.json'))
  const watchlistMatch =
    watchlistEntries.find((e) => e.companyName === trimmed) ??
    watchlistEntries.find(
      (e) => typeof e.companyName === 'string' && e.companyName.toLowerCase() === lower,
    )

  return {
    companyName: watchlistMatch?.companyName ?? trimmed,
    matchedTrackerEntries: [],
  }
}

export async function saveCompanyBrief({ companyName, brief, dataDir }) {
  const resolved = await resolveCompanyContext(companyName, dataDir)
  const researchPath = path.join(dataDir, 'company-research.json')
  const records = await readJsonArray(researchPath)

  const index = records.findIndex((r) => r.companyName === resolved.companyName)
  const existing = index === -1 ? null : records[index]
  const mergedNotes = mergeCompanyBrief(existing?.notes, brief)
  const preservedMyNotes = MY_NOTES_HEADING_RE.test(mergedNotes)
  const now = new Date().toISOString()

  const record =
    index === -1
      ? {
          companyName: resolved.companyName,
          notes: mergedNotes,
          createdAt: now,
          updatedAt: now,
        }
      : {
          ...existing,
          notes: mergedNotes,
          updatedAt: now,
        }

  if (index === -1) {
    records.push(record)
  } else {
    records[index] = record
  }

  await mkdir(path.dirname(researchPath), { recursive: true })
  await writeFile(researchPath, JSON.stringify(records, null, 2) + '\n', 'utf-8')

  return {
    companyName: resolved.companyName,
    created: index === -1,
    preservedMyNotes,
    updatedAt: now,
    matchedTrackerEntries: resolved.matchedTrackerEntries,
  }
}

async function readStdin() {
  const chunks = []
  for await (const chunk of process.stdin) {
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf-8')
}

function parseArgs(argv) {
  let company = ''
  let file = ''
  let dataDir = ''

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--company' && argv[i + 1]) {
      company = argv[++i]
    } else if (arg === '--file' && argv[i + 1]) {
      file = argv[++i]
    } else if (arg === '--data-dir' && argv[i + 1]) {
      dataDir = argv[++i]
    }
  }

  return { company, file, dataDir }
}

async function main() {
  const { company, file, dataDir } = parseArgs(process.argv.slice(2))
  if (!company.trim()) {
    console.error('Usage: save-brief.mjs --company "<Company Name>" [--file <brief.md>] [--data-dir <dir>]')
    process.exit(1)
  }

  const brief = file ? await readFile(file, 'utf-8') : await readStdin()
  if (!brief.trim()) {
    console.error('Error: brief content is empty (pass via stdin or --file).')
    process.exit(1)
  }

  const scriptDir = path.dirname(fileURLToPath(import.meta.url))
  const defaultDataDir = path.resolve(scriptDir, '..', '..', '..', '..', 'data')
  const result = await saveCompanyBrief({
    companyName: company,
    brief,
    dataDir: dataDir ? path.resolve(dataDir) : defaultDataDir,
  })

  console.log(JSON.stringify(result, null, 2))
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isDirectRun) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
