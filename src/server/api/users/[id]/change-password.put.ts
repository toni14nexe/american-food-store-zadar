import { defineEventHandler, readBody, createError, getRouterParam } from 'h3'
import bcrypt from 'bcrypt'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { validatePassword } from '~/utils/validations'

export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)

  // A user may only change their own password.
  if (getRouterParam(event, 'id') !== userId)
    throw createError({ statusCode: 403, message: 'You are not authorized to change this password' })

  const { newPassword } = (await readBody(event)) ?? {}
  if (typeof newPassword !== 'string' || !validatePassword(newPassword))
    throw createError({ statusCode: 400, message: 'Password is too weak' })

  await prisma.user.update({
    where: { id: userId },
    data: { password: await bcrypt.hash(newPassword, 10), updatedAt: new Date() }
  })

  return { message: 'Password updated successfully' }
})
