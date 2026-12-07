import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { purgeCatalogCache } from '~/server/utils/cdn'
import { toHttpError } from '~/server/utils/dbError'

export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'ID parameter is required' })
  const body = await readBody(event)

  try {
    const category = await prisma.productCategory.update({
      where: { id },
      data: {
        name: body.name,
        parentId: body.parentId ? body.parentId : null,
        image: body.image ? body.image : null,
        updatedAt: new Date()
      }
    })
    await purgeCatalogCache()
    return category
  } catch (error) {
    throw toHttpError(error, 'Ažuriranje kategorije nije uspjelo')
  }
})
