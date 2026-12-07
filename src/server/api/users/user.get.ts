import { createError, defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'

export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw createError({ statusCode: 404, message: 'User not found' })

  const { password, forgetPassHash, verificationToken, ...safeUser } = user
  return safeUser
})
