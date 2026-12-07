import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'

export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  return prisma.coupon.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 100,
    select: {
      id: true, code: true, title: true, points: true, status: true, expiresAt: true,
      redeemedAt: true, createdAt: true, reward: { select: { image: true } }
    }
  })
})
