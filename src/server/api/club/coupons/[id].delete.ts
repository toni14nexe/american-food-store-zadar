import { createError, defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'

/** Cancels an unused coupon and frees its reserved points. */
export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  const { count } = await prisma.coupon.updateMany({
    where: { id: getRouterParam(event, 'id'), userId, status: 'active' },
    data: { status: 'cancelled' }
  })
  if (!count) throw createError({ statusCode: 404, message: 'Kupon nije pronađen' })
  return { ok: true }
})
