import { defineEventHandler, readBody, createError } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { awardPoints, getClubSettings } from '~/server/utils/club'
import { signAuthToken } from '~/server/utils/auth'

/** Confirms an email address, grants the welcome points and signs the member in. */
export default defineEventHandler(async event => {
  const body = await readBody(event)
  const token = typeof body?.token === 'string' ? body.token.trim() : ''

  // An empty token must never match a user (Prisma ignores undefined filters).
  if (token.length < 32)
    throw createError({ statusCode: 400, message: 'Invalid verification token' })

  const user = await prisma.user.findFirst({
    where: { verificationToken: token, deletedAt: null }
  })
  if (!user) throw createError({ statusCode: 404, message: 'Invalid verification token' })
  if (user.verified) return { message: 'Email is already verificated' }

  const settings = await getClubSettings()
  await prisma.$transaction(async tx => {
    await tx.user.update({ where: { id: user.id }, data: { verified: true } })
    if ((user.role ?? 'user') === 'user') {
      const alreadyGranted = await tx.pointEntry.count({ where: { userId: user.id, type: 'signup' } })
      if (!alreadyGranted)
        await awardPoints(tx, {
          userId: user.id,
          points: settings.signupBonus,
          type: 'signup',
          description: 'Poklon bodovi za učlanjenje'
        })
    }
  })

  return {
    message: 'Email verified successfully',
    signupBonus: settings.signupBonus,
    token: signAuthToken(user),
    role: user.role
  }
})
