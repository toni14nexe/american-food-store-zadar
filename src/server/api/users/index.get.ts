import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'

// Admin only (see the auth middleware). Never returns passwords or tokens.
export default defineEventHandler(async () => {
  return prisma.user.findMany({
    select: {
      id: true,
      email: true,
      firstname: true,
      lastname: true,
      mobile: true,
      country: true,
      place: true,
      address: true,
      role: true,
      verified: true,
      createdAt: true,
      updatedAt: true,
      deletedAt: true,
      firstLogin: true,
      lastLogin: true
    },
    orderBy: { createdAt: 'desc' }
  })
})
