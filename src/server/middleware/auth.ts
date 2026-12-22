import { createError, defineEventHandler, getHeader, getRequestURL } from 'h3'
import { loadAuthAccount, verifyAuthToken } from '~/server/utils/auth'

type Access = 'public' | 'user' | 'staff' | 'admin'

/** Who may call an API route. Anything not listed is public. */
function accessFor(path: string, method: string): Access {
  if (!path.startsWith('/api/')) return 'public'

  // American Club
  if (path.startsWith('/api/club/admin/')) return 'admin'
  if (path.startsWith('/api/club/staff/')) return 'staff'
  if (path === '/api/club/register' || path === '/api/club/rewards' || path === '/api/club/promotions' || path === '/api/club/settings')
    return method === 'GET' || path === '/api/club/register' ? 'public' : 'admin'
  if (path.startsWith('/api/club/')) return 'user'

  if (path === '/api/auth/refresh') return 'user'
  if (path === '/api/users/user') return 'user'
  if (/^\/api\/users\/[^/]+\/change-password$/.test(path)) return 'user'
  if (path === '/api/users' || path.startsWith('/api/users/')) return 'admin'

  // Catalogue: anyone may read, only admins may change it.
  if (path.startsWith('/api/product') && method !== 'GET') return 'admin'

  // Discount codes: managed by admins; buyers may only check a code they
  // typed (/api/discount/check) and read the site banner (/api/discount/banner).
  if (path === '/api/discounts' || path.startsWith('/api/discounts/')) return 'admin'

  if (path === '/api/order' || path.startsWith('/api/order/')) {
    // Anyone may place an order and open their own order page (by its id),
    // but the order list and export contain customer data.
    if (path === '/api/order' && method === 'POST') return 'public'
    if (method === 'GET' && path !== '/api/order' && path !== '/api/order/export')
      return 'public'
    return 'admin'
  }

  return 'public'
}

export default defineEventHandler(async event => {
  // Normalise so `/API//users/` cannot slip past the rules above.
  const path = getRequestURL(event)
    .pathname.toLowerCase()
    .replace(/\/{2,}/g, '/')
    .replace(/(.)\/$/, '$1')
  const access = accessFor(path, event.method)
  if (access === 'public') return

  const token = getHeader(event, 'authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]
  const claims = verifyAuthToken(token)
  if (!claims) throw createError({ statusCode: 401, message: 'Unauthorized' })

  // The database is the source of truth: deleted, unverified or demoted
  // accounts lose access, whatever an old token says (cached for a few
  // seconds per function instance, see loadAuthAccount).
  const user = await loadAuthAccount(claims.userId)
  if (!user || user.deletedAt || !user.verified)
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  if (access === 'admin' && user.role !== 'admin')
    throw createError({ statusCode: 403, message: 'Forbidden' })
  if (access === 'staff' && user.role !== 'admin' && user.role !== 'staff')
    throw createError({ statusCode: 403, message: 'Forbidden' })

  event.context.user = { userId: user.id, role: user.role ?? 'user' }
})
