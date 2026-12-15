export type CvFile = {
  /** Relative POSIX path inside the CV folder (e.g. "resume-2026.pdf" or "backend/cv.pdf") */
  id: string
  /** Display name without the .pdf extension */
  name: string
  /** Filename with extension */
  filename: string
  /** Relative POSIX path inside the CV folder */
  relativePath: string
  /** File size in bytes */
  sizeBytes: number
  /** Last modified timestamp (ISO 8601) */
  updatedAt: string
}

export type CvFileContent = {
  buffer: Buffer
  filename: string
  sizeBytes: number
  updatedAt: string
}
