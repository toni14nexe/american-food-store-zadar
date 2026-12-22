import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'

/** Backoffice list of discount codes, newest validity first. */
export default defineEventHandler(async () =>
  prisma.discountCode.findMany({ orderBy: [{ validFrom: 'desc' }, { createdAt: 'desc' }] })
)
