import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchMetadata } from './metadata'

describe('fetchMetadata', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('parses og:title, og:description, og:image from a successful response', async () => {
    const html = `
      <html><head>
        <meta property="og:title" content="Great Article" />
        <meta property="og:description" content="A description" />
        <meta property="og:image" content="https://example.com/thumb.png" />
      </head></html>
    `
    vi.mocked(fetch).mockResolvedValue(
      new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } })
    )

    const result = await fetchMetadata('https://example.com/article')

    expect(result).toEqual({
      title: 'Great Article',
      description: 'A description',
      imageUrl: 'https://example.com/thumb.png',
    })
  })

  it('falls back to <title> when og:title is missing', async () => {
    const html = `<html><head><title>Fallback Title</title></head></html>`
    vi.mocked(fetch).mockResolvedValue(
      new Response(html, { status: 200, headers: { 'content-type': 'text/html' } })
    )

    const result = await fetchMetadata('https://example.com/article')

    expect(result?.title).toBe('Fallback Title')
  })

  it('returns partial metadata when only some tags are present', async () => {
    const html = `
      <html><head>
        <meta property="og:image" content="https://example.com/thumb.png" />
      </head></html>
    `
    vi.mocked(fetch).mockResolvedValue(
      new Response(html, { status: 200, headers: { 'content-type': 'text/html' } })
    )

    const result = await fetchMetadata('https://example.com/article')

    expect(result).toEqual({ imageUrl: 'https://example.com/thumb.png' })
  })

  it('returns null on a non-2xx response', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('not found', { status: 404 }))

    const result = await fetchMetadata('https://example.com/missing')

    expect(result).toBeNull()
  })

  it('returns null on a network error', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('network down'))

    const result = await fetchMetadata('https://example.com/unreachable')

    expect(result).toBeNull()
  })

  it('returns null on a 2xx response with no usable tags', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response('<html><head></head></html>', { status: 200, headers: { 'content-type': 'text/html' } })
    )

    const result = await fetchMetadata('https://example.com/bare')

    expect(result).toBeNull()
  })

  it('returns null for a non-HTML content-type without reading the body', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response('%PDF-1.4 binary data', { status: 200, headers: { 'content-type': 'application/pdf' } })
    )

    const result = await fetchMetadata('https://example.com/file.pdf')

    expect(result).toBeNull()
  })

  it('returns null when the <title> is whitespace only', async () => {
    const html = `<html><head><title>   </title></head></html>`
    vi.mocked(fetch).mockResolvedValue(
      new Response(html, { status: 200, headers: { 'content-type': 'text/html' } })
    )

    const result = await fetchMetadata('https://example.com/blank-title')

    expect(result).toBeNull()
  })
})
