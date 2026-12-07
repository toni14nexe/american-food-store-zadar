import { createError, defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { parseCouponCode, publicMember } from '~/server/utils/club'

/** Looks up a coupon scanned or typed at the till. */
export default defineEventHandler(async event => {
  const code = parseCouponCode(getRouterParam(event, 'code'))
  if (!code) throw createError({ statusCode: 400, message: 'Neispravan kod kupona' })

  const coupon = await prisma.coupon.findUnique({
    where: { code },
    include: {
      user: { select: { id: true, email: true, firstname: true, lastname: true } },
      reward: { select: { image: true, description: true } },
      redeemedBy: { select: { id: true, email: true, firstname: true, lastname: true } }
    }
  })
  if (!coupon) throw createError({ statusCode: 404, message: 'Kupon ne postoji' })

  const expired = coupon.status === 'active' && coupon.expiresAt < new Date()
  return {
    code: coupon.code,
    title: coupon.title,
    description: coupon.reward.description,
    image: coupon.reward.image,
    points: coupon.points,
    status: expired ? 'expired' : coupon.status,
    expiresAt: coupon.expiresAt,
    createdAt: coupon.createdAt,
    redeemedAt: coupon.redeemedAt,
    redeemedBy: coupon.redeemedBy ? publicMember(coupon.redeemedBy) : null,
    member: publicMember(coupon.user)
  }
})
