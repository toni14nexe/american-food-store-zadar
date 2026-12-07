import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { publicMember } from '~/server/utils/club'

/** Coupons confirmed today, for the till screen. Staff see only their own. */
export default defineEventHandler(async event => {
  const me = requireAuthUser(event)
  const since = new Date()
  since.setHours(0, 0, 0, 0)
  const coupons = await prisma.coupon.findMany({
    where: {
      status: 'redeemed',
      redeemedAt: { gte: since },
      ...(me.role === 'admin' ? {} : { redeemedById: me.userId })
    },
    orderBy: { redeemedAt: 'desc' },
    include: { user: { select: { id: true, email: true, firstname: true, lastname: true } } }
  })
  return coupons.map(c => ({
    code: c.code, title: c.title, points: c.points, redeemedAt: c.redeemedAt, member: publicMember(c.user)
  }))
})
