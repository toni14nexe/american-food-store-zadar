import { defineEventHandler, getQuery } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'

/** The member's points history, newest first. */
export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  const take = Math.min(Number(getQuery(event).take) || 50, 200)
  return prisma.pointEntry.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take,
    select: { id: true, points: true, type: true, description: true, expiresAt: true, remaining: true, createdAt: true }
  })
})
