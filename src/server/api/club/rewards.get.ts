import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'

/** Public reward catalogue (shown on the club landing page and in the app). */
export default defineEventHandler(async () => {
  const now = new Date()
  return prisma.reward.findMany({
    where: {
      deletedAt: null,
      active: true,
      AND: [
        { OR: [{ availableFrom: null }, { availableFrom: { lte: now } }] },
        { OR: [{ availableTo: null }, { availableTo: { gte: now } }] }
      ]
    },
    orderBy: [{ points: 'asc' }, { sortOrder: 'asc' }],
    select: { id: true, title: true, description: true, image: true, points: true, availableTo: true }
  })
})
