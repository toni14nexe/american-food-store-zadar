import { createError, defineEventHandler, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { purgeCatalogCache } from '~/server/utils/cdn'
import { toHttpError } from '~/server/utils/dbError'

export default defineEventHandler(async event => {
  const body = await readBody(event)
  if (!body?.productCategoryId)
    throw createError({ statusCode: 400, message: 'Odaberite kategoriju' })

  try {
    const product = await prisma.product.create({
      data: {
        name: body.name,
        description: body.description,
        price: body.price,
        available: body.available,
        bestseller: body.bestseller === true,
        images: body.images || [],
        videos: body.videos || [],
        discountPrice: body.discountPrice,
        anchorPrice: body.anchorPrice ?? body.price,
        productCategoryId: body.productCategoryId
      },
      select: { id: true }
    })
    await purgeCatalogCache()
    return product
  } catch (error) {
    throw toHttpError(error, 'Dodavanje proizvoda nije uspjelo')
  }
})
