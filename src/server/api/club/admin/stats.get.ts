import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'

/** Overview numbers for the club dashboard. */
export default defineEventHandler(async () => {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const days30 = new Date(now.getTime() - 30 * 86_400_000)
  const members = { role: 'user', verified: true, deletedAt: null }

  const [
    memberCount, newMembers, pendingReceipts, approved30, issued30, redeemed30,
    couponsRedeemed30, activeCoupons, outstanding, topRewards, recentReceipts, dailyReceipts
  ] = await Promise.all([
    prisma.user.count({ where: members }),
    prisma.user.count({ where: { ...members, createdAt: { gte: monthStart } } }),
    prisma.receipt.count({ where: { status: 'pending' } }),
    prisma.receipt.aggregate({ where: { status: 'approved', reviewedAt: { gte: days30 } }, _sum: { amount: true }, _count: true }),
    prisma.pointEntry.aggregate({ where: { points: { gt: 0 }, createdAt: { gte: days30 } }, _sum: { points: true } }),
    prisma.pointEntry.aggregate({ where: { type: 'redeem', createdAt: { gte: days30 } }, _sum: { points: true } }),
    prisma.coupon.count({ where: { status: 'redeemed', redeemedAt: { gte: days30 } } }),
    prisma.coupon.count({ where: { status: 'active', expiresAt: { gt: now } } }),
    prisma.pointEntry.aggregate({ where: { remaining: { gt: 0 }, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }, _sum: { remaining: true } }),
    prisma.coupon.groupBy({ by: ['title'], where: { status: 'redeemed' }, _count: { _all: true }, orderBy: { _count: { title: 'desc' } }, take: 5 }),
    prisma.receipt.findMany({ where: { status: 'pending' }, orderBy: { createdAt: 'asc' }, take: 5, include: { user: { select: { firstname: true, lastname: true, email: true } } } }),
    prisma.$queryRaw<{ day: Date; count: bigint; amount: number | null }[]>`
      SELECT date_trunc('day', "purchasedAt") AS day, count(*) AS count, sum(amount)::float AS amount
      FROM "Receipt" WHERE status = 'approved' AND "purchasedAt" >= ${days30}
      GROUP BY 1 ORDER BY 1`
  ])

  return {
    memberCount,
    newMembers,
    pendingReceipts,
    approvedReceipts30: approved30._count,
    receiptAmount30: Number(approved30._sum.amount ?? 0),
    pointsIssued30: issued30._sum.points ?? 0,
    pointsRedeemed30: -(redeemed30._sum.points ?? 0),
    couponsRedeemed30,
    activeCoupons,
    outstandingPoints: outstanding._sum.remaining ?? 0,
    topRewards: topRewards.map(r => ({ title: r.title, count: r._count._all })),
    recentReceipts: recentReceipts.map(r => ({
      id: r.id, amount: r.amount, createdAt: r.createdAt,
      member: [r.user.firstname, r.user.lastname].filter(Boolean).join(' ') || r.user.email
    })),
    daily: dailyReceipts.map(d => ({ day: d.day, count: Number(d.count), amount: d.amount ?? 0 }))
  }
})
