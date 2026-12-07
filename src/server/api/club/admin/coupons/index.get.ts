import { defineEventHandler, getQuery } from 'h3'
import { prisma } from '~/server/utils/prisma'

/** Issued coupons; "redeemed" shows who confirmed each one and when. */
export default defineEventHandler(async event => {
  const query = getQuery(event)
  const status = ['active', 'redeemed', 'cancelled'].includes(String(query.status)) ? String(query.status) : undefined
  const page = Math.max(Number(query.page) || 1, 1)
  const perPage = Math.min(Math.max(Number(query.perPage) || 20, 1), 100)
  const where = status ? { status } : {}
  const person = { select: { id: true, firstname: true, lastname: true, email: true } }

  const [total, coupons] = await Promise.all([
    prisma.coupon.count({ where }),
    prisma.coupon.findMany({
      where,
      orderBy: status === 'redeemed' ? { redeemedAt: 'desc' } : { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
      include: { user: person, redeemedBy: person }
    })
  ])
  return { total, coupons }
})
