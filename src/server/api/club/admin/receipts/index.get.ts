import { defineEventHandler, getQuery } from 'h3'
import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async event => {
  const query = getQuery(event)
  const status = ['pending', 'approved', 'rejected'].includes(String(query.status)) ? String(query.status) : undefined
  const page = Math.max(Number(query.page) || 1, 1)
  const perPage = Math.min(Math.max(Number(query.perPage) || 20, 1), 100)
  const where = status ? { status } : {}
  if (query.countOnly === 'true') return { total: await prisma.receipt.count({ where }), receipts: [] }

  const userSelect = { select: { id: true, firstname: true, lastname: true, email: true } }

  const [total, receipts] = await Promise.all([
    prisma.receipt.count({ where }),
    prisma.receipt.findMany({
      where,
      // Oldest pending first (a queue); otherwise newest first.
      orderBy: { createdAt: status === 'pending' ? 'asc' : 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
      include: { user: userSelect, reviewedBy: userSelect }
    })
  ])
  return { total, receipts }
})
