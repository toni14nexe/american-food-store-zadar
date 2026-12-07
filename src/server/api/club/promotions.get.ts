import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'

/** Current and upcoming (next 14 days) promotions. */
export default defineEventHandler(async () => {
  const now = new Date()
  const horizon = new Date(now.getTime() + 14 * 86_400_000)
  return prisma.promotion.findMany({
    where: { deletedAt: null, active: true, endsAt: { gte: now }, startsAt: { lte: horizon } },
    orderBy: { startsAt: 'asc' },
    select: {
      id: true, title: true, description: true, image: true, kind: true, multiplier: true,
      bonusPoints: true, minAmount: true, weekdays: true, startTime: true, endTime: true,
      startsAt: true, endsAt: true
    }
  })
})
