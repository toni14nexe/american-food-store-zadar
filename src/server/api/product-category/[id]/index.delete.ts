import { createError, defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { purgeCatalogCache } from '~/server/utils/cdn'
import { toHttpError } from '~/server/utils/dbError'

export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'ID parameter is required' })

  try {
    await prisma.productCategory.update({ where: { id }, data: { deletedAt: new Date() }, select: { id: true } })
  } catch (error) {
    throw toHttpError(error, 'Brisanje kategorije nije uspjelo')
  }
  await purgeCatalogCache()
  return { message: 'Webshop category deleted successfully' }
})
