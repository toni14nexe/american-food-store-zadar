import { createError, defineEventHandler, readBody } from 'h3'
import bcrypt from 'bcrypt'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { validatePassword } from '~/utils/validations'

// Only these profile fields may be changed by the user themselves. Role,
// verification, tokens and timestamps are never taken from the request.
const PROFILE_FIELDS = ['firstname', 'lastname', 'mobile', 'country', 'place', 'address'] as const

export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  const body = (await readBody(event)) ?? {}
  const data: Record<string, string | null> = {}

  for (const field of PROFILE_FIELDS) {
    if (!(field in body)) continue
    const value = body[field]
    if (value !== null && (typeof value !== 'string' || value.length > 200))
      throw createError({ statusCode: 400, message: `Invalid ${field}` })
    data[field] = value === null ? null : value.trim()
  }

  if ('password' in body) {
    if (typeof body.password !== 'string' || !validatePassword(body.password))
      throw createError({ statusCode: 400, message: 'Password is too weak' })
    data.password = await bcrypt.hash(body.password, 10)
  }

  if (!Object.keys(data).length)
    throw createError({ statusCode: 400, message: 'Nothing to update' })

  const user = await prisma.user.update({
    where: { id: userId },
    data: { ...data, updatedAt: new Date() }
  })

  const { password, forgetPassHash, verificationToken, ...safeUser } = user
  return { statusCode: 200, user: safeUser }
})
