'use client'

import { resolveStaticApiRequest, type StaticSnapshot } from '@/lib/static-api'

const IS_STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true'
const STATIC_BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/job-search'
const STATIC_BUILD_ID = process.env.NEXT_PUBLIC_STATIC_BUILD_ID ?? ''

let installed = false
let snapshotPromise: Promise<StaticSnapshot> | null = null

function loadSnapshot(nativeFetch: typeof window.fetch): Promise<StaticSnapshot> {
  if (!snapshotPromise) {
    const query = STATIC_BUILD_ID ? `?v=${encodeURIComponent(STATIC_BUILD_ID)}` : ''
    const url = `${STATIC_BASE_PATH}/static-data/snapshot.json${query}`
    snapshotPromise = nativeFetch(url, { cache: 'no-store' }).then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load static snapshot (${res.status})`)
      }
      return res.json() as Promise<StaticSnapshot>
    })
  }
  return snapshotPromise
}

function extractUrlAndMethod(
  input: RequestInfo | URL,
  init?: RequestInit,
): { rawUrl: string; method: string } | null {
  if (typeof input === 'string') {
    if (!input.startsWith('/api/')) return null
    return { rawUrl: input, method: init?.method ?? 'GET' }
  }
  if (input instanceof URL) {
    if (input.origin !== window.location.origin || !input.pathname.startsWith('/api/')) {
      return null
    }
    return { rawUrl: `${input.pathname}${input.search}`, method: init?.method ?? 'GET' }
  }
  if (typeof Request !== 'undefined' && input instanceof Request) {
    const parsed = new URL(input.url, window.location.origin)
    if (parsed.origin !== window.location.origin || !parsed.pathname.startsWith('/api/')) {
      return null
    }
    return {
      rawUrl: `${parsed.pathname}${parsed.search}`,
      method: init?.method ?? input.method ?? 'GET',
    }
  }
  return null
}

function installStaticApiFetch() {
  if (installed || typeof window === 'undefined') return
  installed = true

  const nativeFetch = window.fetch.bind(window)
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const match = extractUrlAndMethod(input, init)
    if (!match) {
      return nativeFetch(input, init)
    }

    const snapshot = await loadSnapshot(nativeFetch)
    const result = resolveStaticApiRequest(match.rawUrl, match.method, snapshot)
    if (!result) {
      return nativeFetch(input, init)
    }

    if (result.readOnlyBlocked) {
      window.alert(
        'This GitHub Pages site is a read-only snapshot. Run the app locally with `pnpm dev` to save changes.',
      )
    }

    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

// Install synchronously at module evaluation so it is active before any page useEffect fires.
if (IS_STATIC_EXPORT && typeof window !== 'undefined') {
  installStaticApiFetch()
}

export function StaticApiShim() {
  return null
}
