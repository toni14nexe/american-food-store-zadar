import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { getBalance, getClubSettings, maybeGrantBirthdayBonus, settleExpiredPoints } from '~/server/utils/club'

/** Member dashboard: profile, points, next reward and unread notifications. */
export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } })

  await settleExpiredPoints(userId)
  await maybeGrantBirthdayBonus(user)

  const now = new Date()
  const [settings, balance, rewards, unread, pendingReceipts] = await Promise.all([
    getClubSettings(),
    getBalance(userId),
    prisma.reward.findMany({
      where: {
        deletedAt: null,
        active: true,
        AND: [
          { OR: [{ availableFrom: null }, { availableFrom: { lte: now } }] },
          { OR: [{ availableTo: null }, { availableTo: { gte: now } }] }
        ]
      },
      orderBy: { points: 'asc' },
      select: { id: true, title: true, points: true, image: true }
    }),
    prisma.notification.count({
      where: {
        OR: [{ userId }, { userId: null }],
        createdAt: { gt: user.notificationsSeenAt ?? user.createdAt }
      }
    }),
    prisma.receipt.count({ where: { userId, status: 'pending' } })
  ])

  return {
    profile: {
      id: user.id,
      email: user.email,
      firstname: user.firstname,
      lastname: user.lastname,
      mobile: user.mobile,
      birthday: user.birthday,
      marketingConsent: user.marketingConsent,
      role: user.role,
      memberSince: user.createdAt
    },
    balance,
    nextReward: rewards.find(r => r.points > balance.spendable) ?? null,
    affordableRewards: rewards.filter(r => r.points <= balance.spendable).length,
    unreadNotifications: unread,
    pendingReceipts,
    settings: {
      pointsPerEuro: settings.pointsPerEuro,
      pointsValidMonths: settings.pointsValidMonths,
      receiptMaxAgeDays: settings.receiptMaxAgeDays,
      couponValidDays: settings.couponValidDays
    }
  }
})
