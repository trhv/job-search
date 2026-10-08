import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchLogo, pickLogoHref } from './logo'

function htmlResponse(html: string, init: ResponseInit = {}): Response {
  return new Response(html, {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8' },
    ...init,
  })
}

describe('pickLogoHref', () => {
  it('prefers apple-touch-icon over icon and og:image', () => {
    const html = `
      <head>
        <meta property="og:image" content="/og.png" />
        <link rel="icon" href="/icon.png" sizes="512x512" />
        <link rel="apple-touch-icon" href="/touch.png" />
      </head>
    `
    expect(pickLogoHref(html)).toBe('/touch.png')
  })

  it('picks the largest icon by sizes, treating "any" as large', () => {
    const html = `
      <head>
        <link rel="icon" href="/16.png" sizes="16x16" />
        <link rel="shortcut icon" href="/192.png" sizes="32x32 192x192" />
        <link rel="icon" href="/plain.ico" />
      </head>
    `
    expect(pickLogoHref(html)).toBe('/192.png')
    expect(pickLogoHref(`<link rel="icon" href="/a.png" sizes="64x64"><link rel="icon" href="/logo.svg" sizes="any">`)).toBe(
      '/logo.svg',
    )
  })

  it('falls back to og:image when there are no icon links', () => {
    expect(pickLogoHref(`<meta property="og:image" content="https://cdn.example.com/og.png" />`)).toBe(
      'https://cdn.example.com/og.png',
    )
  })

  it('ignores data: URIs', () => {
    const html = `<link rel="icon" href="data:," /><meta property="og:image" content="data:image/png;base64,AAA" />`
    expect(pickLogoHref(html)).toBeNull()
  })

  it('returns null when the page has nothing usable', () => {
    expect(pickLogoHref('<html><head><title>x</title></head></html>')).toBeNull()
  })
})

describe('fetchLogo', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('resolves a relative icon href against the page URL', async () => {
    vi.mocked(fetch).mockResolvedValue(htmlResponse(`<head><link rel="apple-touch-icon" href="img/touch.png"></head>`))

    expect(await fetchLogo('https://acme.com/careers/')).toBe('https://acme.com/careers/img/touch.png')
  })

  it('keeps an absolute icon href as-is', async () => {
    vi.mocked(fetch).mockResolvedValue(htmlResponse(`<link rel="icon" href="https://cdn.acme.com/fav.png">`))

    expect(await fetchLogo('https://acme.com')).toBe('https://cdn.acme.com/fav.png')
  })

  it('falls back to /favicon.ico on the origin when the page has no icon', async () => {
    vi.mocked(fetch).mockResolvedValue(htmlResponse('<head><title>Acme</title></head>'))

    expect(await fetchLogo('https://acme.com/careers/jobs')).toBe('https://acme.com/favicon.ico')
  })

  it('falls back to /favicon.ico when the site blocks the request', async () => {
    vi.mocked(fetch).mockResolvedValue(htmlResponse('Forbidden', { status: 403 }))

    expect(await fetchLogo('https://acme.com/about')).toBe('https://acme.com/favicon.ico')
  })

  it('falls back to /favicon.ico for a non-HTML response', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }),
    )

    expect(await fetchLogo('https://acme.com')).toBe('https://acme.com/favicon.ico')
  })

  it('returns null on a network error so it can be retried later', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('network down'))

    expect(await fetchLogo('https://acme.com')).toBeNull()
  })

  it('returns null for an unparseable URL', async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError('Invalid URL'))

    expect(await fetchLogo('not a url')).toBeNull()
  })
})
