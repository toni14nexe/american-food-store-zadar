import { defineEventHandler, getQuery, createError } from 'h3'
import type { Prisma } from '@prisma/client'
import { prisma } from '~/server/utils/prisma'
import { categoryWithDescendants, effectivePrice } from '~/server/utils/catalog'

export default defineEventHandler(async event => {
  const query = getQuery(event)
  const categoryName = String(query.categoryName || '').trim()
  const perPage = Math.min(Math.max(Number(query.perPage) || 10, 1), 100)
  const page = Math.max(Number(query.page) || 1, 1)
  const skip = (page - 1) * perPage
  const deletedOnly = query.deletedOnly === 'true'
  const search = String(query.search || '').trim()
  const sortBy = String(query.sortBy || 'newest')
  const bestseller = query.bestseller === 'true'
  // The backoffice needs the full record (the edit form uses the
  // description); the shop's product cards do not.
  const full = query.scope === 'admin'

  const where: Prisma.ProductWhereInput = deletedOnly
    ? { deletedAt: { not: null } }
    : { deletedAt: null }

  if (bestseller) where.bestseller = true
  if (search) where.name = { contains: search, mode: 'insensitive' }

  if (categoryName) {
    const ids = await categoryWithDescendants(categoryName)
    if (!ids)
      throw createError({
        statusCode: 404,
        message: 'Category does not exist or it is deleted'
      })
    where.productCategoryId = { in: ids }
  }

  const select = {
    id: true,
    name: true,
    description: full,
    price: true,
    discountPrice: true,
    anchorPrice: true,
    available: true,
    bestseller: full,
    images: true,
    videos: full,
    sold: full,
    createdAt: true,
    updatedAt: full,
    deletedAt: full,
    productCategoryId: true,
    productCategory: { select: { id: true, name: true } }
  } satisfies Prisma.ProductSelect

  // Price sorting must use the discount price when there is one, which Prisma
  // cannot order by. Sort the (small) list of ids and prices in memory, then
  // load only the requested page.
  if (sortBy === 'lowestPrice' || sortBy === 'highestPrice') {
    const prices = await prisma.product.findMany({
      where,
      select: { id: true, price: true, discountPrice: true, createdAt: true }
    })
    const direction = sortBy === 'lowestPrice' ? 1 : -1
    prices.sort(
      (a, b) =>
        (effectivePrice(a) - effectivePrice(b)) * direction ||
        b.createdAt.getTime() - a.createdAt.getTime()
    )
    const pageIds = prices.slice(skip, skip + perPage).map(p => p.id)
    const rows = pageIds.length
      ? await prisma.product.findMany({ where: { id: { in: pageIds } }, select })
      : []
    const byId = new Map(rows.map(row => [row.id, row]))
    return {
      products: pageIds.map(id => byId.get(id)).filter(Boolean),
      total: prices.length
    }
  }

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      select,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip,
      take: perPage
    })
  ])

  return { products, total }
})
