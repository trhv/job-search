import * as cheerio from 'cheerio'

export type LinkMetadata = {
  title?: string
  description?: string
  imageUrl?: string
}

const FETCH_TIMEOUT_MS = 5000

export async function fetchMetadata(url: string): Promise<LinkMetadata | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })

    if (!response.ok) return null

    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.toLowerCase().includes('html')) return null

    const html = await response.text()
    const $ = cheerio.load(html)

    const title = ($('meta[property="og:title"]').attr('content') || $('title').first().text() || '').trim() || undefined
    const description = ($('meta[property="og:description"]').attr('content') || '').trim() || undefined
    const imageUrl = ($('meta[property="og:image"]').attr('content') || '').trim() || undefined

    if (!title && !description && !imageUrl) return null

    return { title, description, imageUrl }
  } catch {
    return null
  }
}
