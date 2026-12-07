import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async () => {
  const rewards = await prisma.reward.findMany({
    where: { deletedAt: null },
    orderBy: [{ points: 'asc' }, { sortOrder: 'asc' }],
    include: { _count: { select: { coupons: { where: { status: 'redeemed' } } } } }
  })
  return rewards.map(({ _count, ...r }) => ({ ...r, redeemed: _count.coupons }))
})
