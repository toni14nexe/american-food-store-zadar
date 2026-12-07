import { createError, defineEventHandler, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { getBalance, getClubSettings, newCouponCode } from '~/server/utils/club'

/**
 * Turns a reward into a one-time coupon. Its points are reserved now and
 * deducted when staff confirm the coupon at the till.
 */
export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  const { rewardId } = (await readBody(event)) ?? {}
  const now = new Date()

  const reward = await prisma.reward.findFirst({
    where: {
      id: typeof rewardId === 'string' ? rewardId : '',
      deletedAt: null,
      active: true,
      AND: [
        { OR: [{ availableFrom: null }, { availableFrom: { lte: now } }] },
        { OR: [{ availableTo: null }, { availableTo: { gte: now } }] }
      ]
    }
  })
  if (!reward) throw createError({ statusCode: 404, message: 'Nagrada nije dostupna' })

  const settings = await getClubSettings()
  return prisma.$transaction(async tx => {
    // Serialise coupon creation per member so two taps cannot overspend.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${userId}))`
    const balance = await getBalance(userId, tx)
    if (balance.spendable < reward.points)
      throw createError({ statusCode: 400, message: `Nedostaje vam ${reward.points - balance.spendable} bodova` })

    return tx.coupon.create({
      data: {
        code: newCouponCode(),
        userId,
        rewardId: reward.id,
        title: reward.title,
        points: reward.points,
        expiresAt: new Date(now.getTime() + settings.couponValidDays * 86_400_000)
      },
      select: { id: true, code: true }
    })
  })
})
