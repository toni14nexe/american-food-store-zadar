import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'

export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  return prisma.receipt.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 100,
    select: { id: true, image: true, amount: true, purchasedAt: true, status: true, points: true, note: true, createdAt: true }
  })
})
