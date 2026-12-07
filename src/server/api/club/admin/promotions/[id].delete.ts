import { defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async event => {
  await prisma.promotion.update({
    where: { id: getRouterParam(event, 'id')! },
    data: { deletedAt: new Date(), active: false }
  })
  return { ok: true }
})
