import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'

/** Notifications sent to all members. */
export default defineEventHandler(async () =>
  prisma.notification.findMany({ where: { userId: null }, orderBy: { createdAt: 'desc' }, take: 100 })
)
