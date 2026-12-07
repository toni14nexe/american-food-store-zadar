import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'

export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } })
  const seen = user.notificationsSeenAt ?? user.createdAt
  const items = await prisma.notification.findMany({
    where: { OR: [{ userId }, { userId: null }], createdAt: { gte: user.createdAt } },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: { id: true, title: true, body: true, link: true, createdAt: true }
  })
  return items.map(n => ({ ...n, unread: n.createdAt > seen }))
})
