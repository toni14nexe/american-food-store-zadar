import { getHeader, getQuery, getRequestURL, getResponseHeader, getResponseStatus, setResponseHeaders, type H3Event } from 'h3'

/**
 * Netlify CDN caching for public catalogue pages and APIs.
 *
 * Responses are cached at the edge only when they are the same for every
 * visitor: GET, status 200, no Authorization header, no cookie being set, and
 * not a backoffice request. The CDN keeps them for CDN_MAX_AGE seconds and
 * then serves the old copy while fetching a new one in the background. Saving
 * a product or category in the backoffice purges the cache right away
 * (purgeCatalogCache), and every deploy starts with an empty cache.
 */
export const CATALOG_CACHE_TAG = 'catalog'
const CDN_MAX_AGE = 300
const CDN_STALE = 600

const PUBLIC_PAGES = new Set([
  '/',
  '/webshop',
  '/najprodavanije',
  '/o-nama',
  '/kontakt',
  '/kolacici',
  '/uvjeti-prodaje',
  '/uvjeti-koristenja',
  '/zastita-privatnosti',
  '/online-placanje',
  '/pretrazivanje',
  '/club/pravila',
  '/llms.txt',
  '/sitemap.xml',
  '/api/categories',
  '/api/product',
  '/api/search',
  '/api/cjenik.xml',
  '/api/discount/banner'
])

function isCacheablePath(path: string) {
  return (
    PUBLIC_PAGES.has(path) ||
    path.startsWith('/webshop/') ||
    /^\/api\/product\/[^/]+$/.test(path)
  )
}

export function applyCdnCacheHeaders(event: H3Event) {
  if (event.method !== 'GET' && event.method !== 'HEAD') return
  if (getResponseStatus(event) !== 200) return
  if (getHeader(event, 'authorization')) return
  if (getResponseHeader(event, 'set-cookie')) return
  if (getResponseHeader(event, 'netlify-cdn-cache-control')) return

  const path = getRequestURL(event).pathname.replace(/(.)\/$/, '$1')
  if (!isCacheablePath(path)) return
  const query = getQuery(event)
  if (query.scope === 'admin' || query.deletedOnly) return

  setResponseHeaders(event, {
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'Netlify-CDN-Cache-Control': `public, durable, max-age=${CDN_MAX_AGE}, stale-while-revalidate=${CDN_STALE}`,
    'Netlify-Cache-Tag': CATALOG_CACHE_TAG
  })
}

/**
 * Drops the cached catalogue pages after the catalogue changed. Never fails
 * the request: if the purge API is unavailable the cache expires on its own
 * within CDN_MAX_AGE + CDN_STALE seconds.
 */
export async function purgeCatalogCache() {
  const env = (globalThis as any).Netlify?.env
  const token = env?.get?.('NETLIFY_PURGE_API_TOKEN') || process.env.NETLIFY_PURGE_API_TOKEN
  const siteId =
    (globalThis as any).Netlify?.context?.site?.id || env?.get?.('SITE_ID') || process.env.SITE_ID
  if (!token || !siteId) return // local development or not on Netlify

  const purge = () =>
    fetch('https://api.netlify.com/api/v1/purge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ site_id: siteId, cache_tags: [CATALOG_CACHE_TAG] }),
      signal: AbortSignal.timeout(4000)
    })

  try {
    let response = await purge()
    // The API allows two purges per tag every five seconds.
    if (response.status === 429) {
      await new Promise(resolve => setTimeout(resolve, 2600))
      response = await purge()
    }
    if (!response.ok) console.warn('[cdn] cache purge failed with status', response.status)
  } catch (error) {
    console.warn('[cdn] cache purge failed:', (error as Error).message)
  }
}
