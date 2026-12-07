import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { awardPoints, getBalance, spendPoints } from '~/server/utils/club'
import { int, text } from '~/server/utils/clubAdmin'

/** Manually adds (positive) or removes (negative) points, with a reason. */
export default defineEventHandler(async event => {
  const userId = getRouterParam(event, 'id')!
  const admin = requireAuthUser(event)
  const body = (await readBody(event)) ?? {}
  const points = int(body.points, -1_000_000, 1_000_000, 'Bodovi')
  if (!points) throw createError({ statusCode: 400, message: 'Unesite broj bodova' })
  const description = text(body.description, 200, true, 'Razlog')!

  const member = await prisma.user.findFirst({ where: { id: userId, deletedAt: null } })
  if (!member) throw createError({ statusCode: 404, message: 'Član nije pronađen' })

  await prisma.$transaction(async tx => {
    if (points > 0) {
      await awardPoints(tx, { userId, points, type: 'manual', description, createdById: admin.userId })
      await tx.notification.create({
        data: { userId, title: `Dobili ste ${points} bodova`, body: description, link: '/club/racuni' }
      })
    } else {
      await spendPoints(tx, { userId, points: -points, type: 'manual', description, createdById: admin.userId })
    }
  })
  return getBalance(userId)
})
