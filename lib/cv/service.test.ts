import { mkdir, mkdtemp, rm, stat, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { listCvFiles, readCvFile, resolveCvPath } from './service'

const SAMPLE_PDF_BYTES = Buffer.from('%PDF-1.4\n%sample\n%%EOF\n', 'utf-8')

describe('cv service', () => {
  let tempDir: string
  let cvDir: string

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(tmpdir(), 'cv-service-test-'))
    cvDir = path.join(tempDir, 'cv')
  })

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true })
  })

  it('auto-creates a missing CV directory and returns an empty list', async () => {
    const files = await listCvFiles(cvDir)
    expect(files).toEqual([])
    const dirStats = await stat(cvDir)
    expect(dirStats.isDirectory()).toBe(true)
  })

  it('lists top-level and nested PDFs sorted by relativePath while ignoring non-PDFs and hidden entries', async () => {
    await mkdir(path.join(cvDir, 'archive'), { recursive: true })
    await mkdir(path.join(cvDir, '.hidden-dir'), { recursive: true })

    await writeFile(path.join(cvDir, 'Resume-2026.PDF'), SAMPLE_PDF_BYTES)
    await writeFile(path.join(cvDir, 'archive', 'backend-cv.pdf'), SAMPLE_PDF_BYTES)
    await writeFile(path.join(cvDir, 'notes.txt'), 'not a pdf', 'utf-8')
    await writeFile(path.join(cvDir, '.gitkeep'), '', 'utf-8')
    await writeFile(path.join(cvDir, '.secret.pdf'), SAMPLE_PDF_BYTES)
    await writeFile(path.join(cvDir, '.hidden-dir', 'hidden.pdf'), SAMPLE_PDF_BYTES)

    const files = await listCvFiles(cvDir)
    expect(files).toHaveLength(2)
    expect(files.map((f) => f.relativePath)).toEqual([
      'archive/backend-cv.pdf',
      'Resume-2026.PDF',
    ])

    expect(files[0]).toMatchObject({
      id: 'archive/backend-cv.pdf',
      name: 'backend-cv',
      filename: 'backend-cv.pdf',
      relativePath: 'archive/backend-cv.pdf',
      sizeBytes: SAMPLE_PDF_BYTES.length,
    })
    expect(files[1]).toMatchObject({
      id: 'Resume-2026.PDF',
      name: 'Resume-2026',
      filename: 'Resume-2026.PDF',
      relativePath: 'Resume-2026.PDF',
      sizeBytes: SAMPLE_PDF_BYTES.length,
    })
    expect(Date.parse(files[0].updatedAt)).not.toBeNaN()
  })

  it('reads valid top-level and nested PDF files', async () => {
    await mkdir(path.join(cvDir, '2026'), { recursive: true })
    await writeFile(path.join(cvDir, 'main.pdf'), SAMPLE_PDF_BYTES)
    await writeFile(path.join(cvDir, '2026', 'tailored.pdf'), SAMPLE_PDF_BYTES)

    const topLevel = await readCvFile('main.pdf', cvDir)
    expect(topLevel).not.toBeNull()
    expect(topLevel?.filename).toBe('main.pdf')
    expect(topLevel?.sizeBytes).toBe(SAMPLE_PDF_BYTES.length)
    expect(topLevel?.buffer.equals(SAMPLE_PDF_BYTES)).toBe(true)

    const nested = await readCvFile('2026/tailored.pdf', cvDir)
    expect(nested).not.toBeNull()
    expect(nested?.filename).toBe('tailored.pdf')
    expect(nested?.buffer.equals(SAMPLE_PDF_BYTES)).toBe(true)
  })

  it('returns null when reading missing files or directories named .pdf', async () => {
    await mkdir(path.join(cvDir, 'fake.pdf'), { recursive: true })

    expect(await readCvFile('missing.pdf', cvDir)).toBeNull()
    expect(await readCvFile('fake.pdf', cvDir)).toBeNull()
  })

  it('rejects path traversal, sibling prefix escapes, absolute paths, hidden paths, and non-PDFs', async () => {
    await mkdir(cvDir, { recursive: true })
    const siblingDir = path.join(tempDir, 'cv-evil')
    await mkdir(siblingDir, { recursive: true })
    await writeFile(path.join(siblingDir, 'escape.pdf'), SAMPLE_PDF_BYTES)
    await writeFile(path.join(tempDir, 'secret.pdf'), SAMPLE_PDF_BYTES)
    await writeFile(path.join(cvDir, 'notes.txt'), 'hello', 'utf-8')
    await writeFile(path.join(cvDir, '.hidden.pdf'), SAMPLE_PDF_BYTES)

    expect(resolveCvPath('', cvDir)).toBeNull()
    expect(resolveCvPath('../secret.pdf', cvDir)).toBeNull()
    expect(resolveCvPath('../cv-evil/escape.pdf', cvDir)).toBeNull()
    expect(resolveCvPath('sub/../../secret.pdf', cvDir)).toBeNull()
    expect(resolveCvPath('/etc/passwd.pdf', cvDir)).toBeNull()
    expect(resolveCvPath('notes.txt', cvDir)).toBeNull()
    expect(resolveCvPath('.hidden.pdf', cvDir)).toBeNull()
    expect(resolveCvPath('foo\0bar.pdf', cvDir)).toBeNull()

    expect(await readCvFile('../secret.pdf', cvDir)).toBeNull()
    expect(await readCvFile('../cv-evil/escape.pdf', cvDir)).toBeNull()
    expect(await readCvFile('notes.txt', cvDir)).toBeNull()
    expect(await readCvFile('.hidden.pdf', cvDir)).toBeNull()
  })
})
