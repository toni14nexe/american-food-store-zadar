import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async () =>
  prisma.promotion.findMany({ where: { deletedAt: null }, orderBy: { startsAt: 'desc' } })
)
