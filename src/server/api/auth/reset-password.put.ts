import { defineEventHandler, readBody, createError } from 'h3'
import bcrypt from 'bcrypt'
import { prisma } from '~/server/utils/prisma'
import { validatePassword } from '~/utils/validations'

export default defineEventHandler(async event => {
  const body = await readBody(event)
  const token = typeof body?.forgetPassHash === 'string' ? body.forgetPassHash.trim() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  // An empty token must never match: Prisma ignores `undefined` filters, which
  // would otherwise return the first user in the table.
  if (token.length < 32)
    throw createError({ statusCode: 400, message: 'Invalid reset token' })
  if (!validatePassword(password))
    throw createError({ statusCode: 400, message: 'Password is too weak' })

  const user = await prisma.user.findFirst({
    where: { forgetPassHash: token, deletedAt: null }
  })
  if (!user) throw createError({ statusCode: 404, message: 'Invalid reset token' })

  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(password, 10), forgetPassHash: null }
  })

  return { message: 'Password changed successfully' }
})
