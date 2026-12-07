import { defineEventHandler, getQuery, createError } from 'h3'
import { prisma } from '~/server/utils/prisma'

async function getAllDescendantCategoryIds(parentId: string): Promise<string[]> {
  const children = await prisma.productCategory.findMany({
    where: { parentId, deletedAt: null },
    select: { id: true }
  })
  const descendantIds = await Promise.all(
    children.map(child => getAllDescendantCategoryIds(child.id))
  )
  return [parentId, ...descendantIds.flat()]
}

const effectivePrice = (product: { price: unknown; discountPrice: unknown }) =>
  Number(product.discountPrice ?? product.price)

export default defineEventHandler(async event => {
  const query = getQuery(event)
  const categoryName = String(query.categoryName || '').trim()
  const perPage = Math.min(Math.max(Number(query.perPage) || 10, 1), 100)
  const page = Math.max(Number(query.page) || 1, 1)
  const skip = (page - 1) * perPage
  const deletedOnly = query.deletedOnly === 'true'
  const search = String(query.search || '').trim()
  const sortBy = String(query.sortBy || 'newest')

  const where: any = deletedOnly
    ? { deletedAt: { not: null } }
    : { deletedAt: null }

  if (search) where.name = { contains: search, mode: 'insensitive' }

  if (categoryName) {
    const rootCategory = await prisma.productCategory.findFirst({
      where: {
        name: { equals: categoryName, mode: 'insensitive' },
        deletedAt: null
      },
      select: { id: true }
    })

    if (!rootCategory)
      throw createError({
        statusCode: 404,
        message: 'Category does not exist or it is deleted'
      })

    where.productCategoryId = {
      in: await getAllDescendantCategoryIds(rootCategory.id)
    }
  }

  const include = { productCategory: true }
  const total = await prisma.product.count({ where })

  // Price sorting must consider the discount price, so it is done in memory
  // over the whole result set before paginating (catalogue is small).
  if (sortBy === 'lowestPrice' || sortBy === 'highestPrice') {
    const all = await prisma.product.findMany({ where, include })
    const direction = sortBy === 'lowestPrice' ? 1 : -1
    all.sort((a, b) => (effectivePrice(a) - effectivePrice(b)) * direction)
    return { products: all.slice(skip, skip + perPage), total }
  }

  const products = await prisma.product.findMany({
    where,
    include,
    orderBy: { createdAt: 'desc' },
    skip,
    take: perPage
  })

  return { products, total }
})
