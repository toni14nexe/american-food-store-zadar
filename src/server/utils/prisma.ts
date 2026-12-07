import { PrismaClient, Prisma } from '@prisma/client'

/**
 * Database connection tuned for serverless (Netlify Functions = AWS Lambda).
 *
 * Every function instance gets its own Prisma pool, and an instance that is
 * frozen between requests keeps its connections open. The database plan
 * allows only ~17 client connections, so with Prisma's default pool size
 * (num_cpus * 2 + 1) a handful of instances used to exhaust it and every
 * request failed with "too many connections" until AWS discarded the idle
 * instances minutes later. Hence:
 *
 * - connection_limit=1: a Lambda instance serves one request at a time.
 * - idle_session_timeout (server side): Postgres closes connections left
 *   behind by frozen or discarded instances after 2 minutes.
 * - max_idle_connection_lifetime (client side, shorter than the server
 *   timeout): Prisma never reuses a connection the server may have closed.
 * - pool/connect/statement timeouts well below the function time limit, so a
 *   request fails fast with a clear error instead of hanging.
 * - `pgbouncer=true` is removed: the Aiven URL points straight at Postgres,
 *   and pgbouncer mode (no prepared statements) made every query 3-5x slower.
 *   Set DATABASE_PGBOUNCER=true only if DATABASE_URL really is a PgBouncer pool.
 */
function databaseUrl() {
  const raw = process.env.DATABASE_URL
  if (!raw || !/^postgres(ql)?:\/\//.test(raw)) return raw

  const url = new URL(raw)
  const params = url.searchParams
  const setDefault = (key: string, value: string) => {
    if (!params.has(key)) params.set(key, value)
  }

  params.delete('pool_max') // not a Prisma option
  if (process.env.DATABASE_PGBOUNCER !== 'true') params.delete('pgbouncer')

  setDefault('connection_limit', process.env.DB_CONNECTION_LIMIT || '1')
  setDefault('pool_timeout', '10')
  setDefault('connect_timeout', '10')
  setDefault('max_idle_connection_lifetime', '60')
  setDefault('application_name', 'americanstore-web')
  setDefault('options', '-c idle_session_timeout=120000 -c statement_timeout=20000')
  return url.toString()
}

/** Connection-level failures that are safe to retry once. */
const RETRYABLE_CODES = new Set(['P1001', 'P1002', 'P1017', 'P2024'])
const RETRYABLE_MESSAGE = /too many (clients|connections)|remaining connection slots|server has closed the connection|connection (reset|terminated|closed)|ECONNRESET/i

function isRetryable(error: unknown) {
  const e = error as { code?: string; errorCode?: string; message?: string }
  return (
    RETRYABLE_CODES.has(e?.code ?? '') ||
    RETRYABLE_CODES.has(e?.errorCode ?? '') ||
    RETRYABLE_MESSAGE.test(e?.message ?? '')
  )
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

function createClient() {
  return new PrismaClient({
    datasourceUrl: databaseUrl(),
    log: [{ level: 'warn', emit: 'stdout' }, { level: 'error', emit: 'stdout' }]
  }).$extends({
    name: 'retry-connection-errors',
    query: {
      async $allOperations({ args, query }) {
        try {
          return await query(args)
        } catch (error) {
          if (!isRetryable(error)) throw error
          console.warn('[prisma] connection error, retrying once:', (error as Error).message)
          await sleep(250)
          return query(args)
        }
      }
    }
  })
}

type ExtendedPrismaClient = ReturnType<typeof createClient>

// One client per function instance (and per dev server across hot reloads).
const globalForPrisma = globalThis as unknown as { prisma?: ExtendedPrismaClient }

export const prisma = globalForPrisma.prisma ?? createClient()
globalForPrisma.prisma = prisma

export const queryMode = Prisma.QueryMode
