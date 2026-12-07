import { defineEventHandler, getHeader, setHeader } from 'h3'

// The storefront calls its own API on the same origin, so in production only
// the site itself is allowed. Any origin is allowed in local development.
function allowedOrigins() {
  const base = (process.env.APP_BASE_URL || 'https://americanstoreszadar.com').replace(/\/$/, '')
  const url = new URL(base)
  const host = url.host.replace(/^www\./, '')
  return new Set([`${url.protocol}//${host}`, `${url.protocol}//www.${host}`])
}

export default defineEventHandler(event => {
  const origin = getHeader(event, 'origin') || ''
  const isProduction = process.env.ENVIROMENT === 'production'

  if (origin && (!isProduction || allowedOrigins().has(origin))) {
    setHeader(event, 'Access-Control-Allow-Origin', origin)
    setHeader(event, 'Vary', 'Origin')
    setHeader(event, 'Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS,PATCH')
    setHeader(event, 'Access-Control-Allow-Headers', 'Content-Type, Authorization')
  }

  if (event.method === 'OPTIONS') {
    event.node.res.statusCode = 204
    return ''
  }
})
