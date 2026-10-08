import * as cheerio from 'cheerio'

const FETCH_TIMEOUT_MS = 15000

// Some company sites reject requests without a browser-like user agent.
const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'

// Only <head> matters; stop reading there so large homepages don't hit the timeout.
const MAX_HTML_BYTES = 512 * 1024

type Candidate = { href: string; size: number }

// Largest dimension from a `sizes` attribute ("32x32 192x192"); "any" (SVG) counts as large.
function parseSize(sizes: string | undefined): number {
  if (!sizes) return 0
  if (sizes.toLowerCase().includes('any')) return 1024
  return Math.max(
    0,
    ...sizes
      .split(/\s+/)
      .map((size) => Number.parseInt(size.split(/x/i)[0], 10))
      .filter((n) => Number.isFinite(n)),
  )
}

function linkCandidates($: cheerio.CheerioAPI, relToken: string): Candidate[] {
  const candidates: Candidate[] = []
  $('link[rel][href]').each((_, el) => {
    const rel = ($(el).attr('rel') ?? '').toLowerCase().split(/\s+/)
    const href = ($(el).attr('href') ?? '').trim()
    if (href && !href.startsWith('data:') && rel.includes(relToken)) {
      candidates.push({ href, size: parseSize($(el).attr('sizes')) })
    }
  })
  return candidates.sort((a, b) => b.size - a.size)
}

/** Picks the best logo href from a page: apple-touch-icon, then largest icon, then og:image. */
export function pickLogoHref(html: string): string | null {
  const $ = cheerio.load(html)
  const touchIcon = linkCandidates($, 'apple-touch-icon')[0]
  if (touchIcon) return touchIcon.href
  const icon = linkCandidates($, 'icon')[0]
  if (icon) return icon.href
  const ogImage = ($('meta[property="og:image"]').attr('content') ?? '').trim()
  return ogImage && !ogImage.startsWith('data:') ? ogImage : null
}

async function readHead(response: Response): Promise<string> {
  if (!response.body) return ''
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let html = ''
  let bytes = 0
  while (bytes < MAX_HTML_BYTES) {
    const { done, value } = await reader.read()
    if (done) break
    bytes += value.byteLength
    html += decoder.decode(value, { stream: true })
    if (/<\/head>/i.test(html)) break
  }
  await reader.cancel()
  return html
}

/**
 * Returns an absolute logo URL for a company website.
 * A reachable site that blocks scraping (403, non-HTML) falls back to its /favicon.ico;
 * a network error or timeout returns null so a later update/backfill can retry.
 */
export async function fetchLogo(websiteUrl: string): Promise<string | null> {
  try {
    const response = await fetch(websiteUrl, {
      headers: { 'user-agent': USER_AGENT },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
    // Resolve against the final URL so redirects (http → https, www) don't break relative hrefs.
    const baseUrl = response.url || websiteUrl
    const contentType = (response.headers.get('content-type') ?? '').toLowerCase()
    if (!response.ok || !contentType.includes('html')) {
      await response.body?.cancel()
      return new URL('/favicon.ico', baseUrl).toString()
    }

    const href = pickLogoHref(await readHead(response)) ?? '/favicon.ico'
    return new URL(href, baseUrl).toString()
  } catch {
    return null
  }
}
