import { defineEventHandler, getQuery } from 'h3'
import { prisma } from '~/server/utils/prisma'

/** Club members with their current points, searchable and paginated. */
export default defineEventHandler(async event => {
  const query = getQuery(event)
  const page = Math.max(Number(query.page) || 1, 1)
  const perPage = Math.min(Math.max(Number(query.perPage) || 20, 1), 100)
  const search = String(query.search || '').trim()
  const role = ['user', 'staff', 'admin'].includes(String(query.role)) ? String(query.role) : undefined

  const where: any = { deletedAt: null, ...(role ? { role } : {}) }
  if (search)
    where.OR = ['email', 'firstname', 'lastname', 'mobile'].map(field => ({
      [field]: { contains: search, mode: 'insensitive' }
    }))

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
      select: {
        id: true, email: true, firstname: true, lastname: true, mobile: true, role: true,
        verified: true, birthday: true, createdAt: true, lastLogin: true, marketingConsent: true
      }
    })
  ])

  const now = new Date()
  const points = await prisma.pointEntry.groupBy({
    by: ['userId'],
    where: {
      userId: { in: users.map(u => u.id) },
      remaining: { gt: 0 },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }]
    },
    _sum: { remaining: true }
  })
  const byUser = new Map(points.map(p => [p.userId, p._sum.remaining ?? 0]))

  return { total, members: users.map(u => ({ ...u, points: byUser.get(u.id) ?? 0 })) }
})
