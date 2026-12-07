import { createError, defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { parseCouponCode, spendPoints } from '~/server/utils/club'

/**
 * Staff confirm a coupon at the till: the coupon is used up and its points
 * are deducted, recording who confirmed it and when.
 */
export default defineEventHandler(async event => {
  const staff = requireAuthUser(event)
  const code = parseCouponCode(getRouterParam(event, 'code'))
  if (!code) throw createError({ statusCode: 400, message: 'Neispravan kod kupona' })

  return prisma.$transaction(async tx => {
    const coupon = await tx.coupon.findUnique({ where: { code } })
    if (!coupon) throw createError({ statusCode: 404, message: 'Kupon ne postoji' })

    // Claim the coupon atomically: only one confirmation can win.
    const claimed = await tx.coupon.updateMany({
      where: { id: coupon.id, status: 'active', expiresAt: { gt: new Date() } },
      data: { status: 'redeemed', redeemedAt: new Date(), redeemedById: staff.userId }
    })
    if (!claimed.count)
      throw createError({
        statusCode: 409,
        message: coupon.status === 'redeemed' ? 'Kupon je već iskorišten' : 'Kupon nije važeći'
      })

    await spendPoints(tx, {
      userId: coupon.userId,
      points: coupon.points,
      type: 'redeem',
      description: `Nagrada: ${coupon.title}`,
      couponId: coupon.id,
      createdById: staff.userId
    })
    await tx.notification.create({
      data: {
        userId: coupon.userId,
        title: 'Nagrada je iskorištena 🎁',
        body: `${coupon.title} – oduzeto ${coupon.points} bodova. Hvala što ste dio American Cluba!`,
        link: '/club/racuni'
      }
    })
    return { ok: true, code, title: coupon.title, points: coupon.points }
  })
})
