import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'

export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  await prisma.user.update({ where: { id: userId }, data: { notificationsSeenAt: new Date() } })
  return { ok: true }
})
