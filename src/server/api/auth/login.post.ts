import { defineEventHandler, readBody, createError } from 'h3'
import bcrypt from 'bcrypt'
import { prisma } from '~/server/utils/prisma'
import { signAuthToken } from '~/server/utils/auth'

const invalid = () => createError({ statusCode: 401, message: 'Invalid email or password' })

export default defineEventHandler(async event => {
  const body = await readBody(event)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!email || !password)
    throw createError({ statusCode: 400, message: 'Email and password are required' })

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || user.deletedAt || !(await bcrypt.compare(password, user.password)))
    throw invalid()

  if (!user.verified)
    throw createError({ statusCode: 403, message: 'Account is not verified yet' })

  const now = new Date()
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: now, ...(user.firstLogin ? {} : { firstLogin: now }) }
  })

  return { token: signAuthToken(user), role: user.role }
})
