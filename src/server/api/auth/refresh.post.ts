import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser, signAuthToken } from '~/server/utils/auth'

// The auth middleware has already verified the token and that the account is
// still active, so a fresh token carries the role currently in the database.
export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } })
  return { token: signAuthToken(user), role: user.role }
})
