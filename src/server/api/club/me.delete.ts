import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { forgetAuthAccount, requireAuthUser } from '~/server/utils/auth'

/**
 * Leaves the club: the account is closed and personal data is removed.
 * Receipts and the points history stay, without a name, for the shop's
 * records.
 */
export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  await prisma.$transaction([
    prisma.coupon.updateMany({ where: { userId, status: 'active' }, data: { status: 'cancelled' } }),
    prisma.user.update({
      where: { id: userId },
      data: {
        email: `deleted-${userId}@deleted.invalid`,
        firstname: null,
        lastname: null,
        mobile: null,
        address: null,
        place: null,
        country: null,
        birthday: null,
        marketingConsent: false,
        password: '',
        verificationToken: null,
        forgetPassHash: null,
        deletedAt: new Date()
      }
    })
  ])
  forgetAuthAccount(userId)
  return { ok: true }
})
