import { createError, defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { getBalance, settleExpiredPoints } from '~/server/utils/club'

/** Everything about one member: profile, points, history, receipts, coupons. */
export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id')!
  const user = await prisma.user.findFirst({
    where: { id, deletedAt: null },
    select: {
      id: true, email: true, firstname: true, lastname: true, mobile: true, role: true, verified: true,
      birthday: true, marketingConsent: true, createdAt: true, lastLogin: true
    }
  })
  if (!user) throw createError({ statusCode: 404, message: 'Član nije pronađen' })

  await settleExpiredPoints(id)
  const author = { select: { firstname: true, lastname: true, email: true } }
  const [balance, history, receipts, coupons] = await Promise.all([
    getBalance(id),
    prisma.pointEntry.findMany({ where: { userId: id }, orderBy: { createdAt: 'desc' }, take: 100, include: { createdBy: author } }),
    prisma.receipt.findMany({ where: { userId: id }, orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.coupon.findMany({ where: { userId: id }, orderBy: { createdAt: 'desc' }, take: 50, include: { redeemedBy: author } })
  ])
  return { user, balance, history, receipts, coupons }
})
