import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { purgeCatalogCache } from '~/server/utils/cdn'
import { toHttpError } from '~/server/utils/dbError'

export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'ID parameter is required' })

  const body = await readBody(event)
  if (!body?.productCategoryId)
    throw createError({ statusCode: 400, message: 'Odaberite kategoriju' })

  // A missing category is reported by the foreign key (P2003), so no
  // separate lookup is needed.
  try {
    const product = await prisma.product.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        price: body.price,
        available: body.available,
        bestseller: body.bestseller === true,
        images: body.images || [],
        videos: body.videos || [],
        productCategoryId: body.productCategoryId,
        discountPrice: body.discountPrice ? body.discountPrice : null,
        anchorPrice: body.anchorPrice ?? undefined,
        updatedAt: new Date()
      },
      select: { id: true }
    })
    await purgeCatalogCache()
    return product
  } catch (error) {
    throw toHttpError(error, 'Ažuriranje proizvoda nije uspjelo')
  }
})
