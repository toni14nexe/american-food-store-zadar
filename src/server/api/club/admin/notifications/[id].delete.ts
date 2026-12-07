import { defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async event => {
  await prisma.notification.deleteMany({ where: { id: getRouterParam(event, 'id'), userId: null } })
  return { ok: true }
})
