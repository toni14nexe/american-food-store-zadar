import { createError, defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { purgeCatalogCache } from '~/server/utils/cdn'
import { toHttpError } from '~/server/utils/dbError'

export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'ID parameter is required' })

  try {
    const product = await prisma.product.update({
      where: { id },
      data: { deletedAt: null, updatedAt: new Date() },
      select: { id: true }
    })
    await purgeCatalogCache()
    return product
  } catch (error) {
    throw toHttpError(error, 'Vraćanje proizvoda nije uspjelo')
  }
})
