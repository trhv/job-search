import * as cheerio from 'cheerio'

export type LinkMetadata = {
  title?: string
  description?: string
  imageUrl?: string
}

const FETCH_TIMEOUT_MS = 5000

export async function fetchMetadata(url: string): Promise<LinkMetadata | null> {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
    let response: Response
    try {
      response = await fetch(url, { signal: controller.signal })
    } finally {
      clearTimeout(timeout)
    }

    if (!response.ok) return null

    const html = await response.text()
    const $ = cheerio.load(html)

    const title = $('meta[property="og:title"]').attr('content') || $('title').first().text() || undefined
    const description = $('meta[property="og:description"]').attr('content') || undefined
    const imageUrl = $('meta[property="og:image"]').attr('content') || undefined

    if (!title && !description && !imageUrl) return null

    return { title, description, imageUrl }
  } catch {
    return null
  }
}
