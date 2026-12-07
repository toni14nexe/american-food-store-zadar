import { createError, defineEventHandler, getQuery } from 'h3'
import type { Prisma } from '@prisma/client'
import { prisma } from '~/server/utils/prisma'
import { effectivePrice } from '~/server/utils/catalog'

export default defineEventHandler(async event => {
  const query = getQuery(event)
  const searchValue = String(query.value || '').trim()
  const page = Math.max(Number(query.page) || 1, 1)
  const perPage = Math.min(Math.max(Number(query.perPage) || 12, 1), 100)
  const skip = (page - 1) * perPage

  if (searchValue.length < 3 || searchValue.length > 100)
    throw createError({
      statusCode: 400,
      statusMessage: 'Search value should be between 3 and 100 chars.'
    })

  const where: Prisma.ProductWhereInput = {
    deletedAt: null,
    name: { contains: searchValue, mode: 'insensitive' }
  }

  // Cheapest first by the price the customer pays (discount included), so
  // sort the matching ids and prices first, then load only this page.
  const prices = await prisma.product.findMany({
    where,
    select: { id: true, price: true, discountPrice: true }
  })
  prices.sort((a, b) => effectivePrice(a) - effectivePrice(b))
  const pageIds = prices.slice(skip, skip + perPage).map(p => p.id)

  const rows = pageIds.length
    ? await prisma.product.findMany({
        where: { id: { in: pageIds } },
        select: {
          id: true,
          name: true,
          price: true,
          discountPrice: true,
          anchorPrice: true,
          available: true,
          images: true,
          createdAt: true,
          productCategoryId: true,
          productCategory: { select: { id: true, name: true } }
        }
      })
    : []
  const byId = new Map(rows.map(row => [row.id, row]))

  return {
    products: pageIds.map(id => byId.get(id)).filter(Boolean),
    totalProducts: prices.length
  }
})
