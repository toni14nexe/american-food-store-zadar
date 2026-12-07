import { defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'

// Soft delete: already issued coupons stay valid.
export default defineEventHandler(async event => {
  await prisma.reward.update({
    where: { id: getRouterParam(event, 'id')! },
    data: { deletedAt: new Date(), active: false }
  })
  return { ok: true }
})
