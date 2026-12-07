import { defineEventHandler, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { purgeCatalogCache } from '~/server/utils/cdn'
import { toHttpError } from '~/server/utils/dbError'

export default defineEventHandler(async event => {
  const body = await readBody(event)

  try {
    const category = await prisma.productCategory.create({
      data: {
        name: body.name,
        parentId: body.parentId || null,
        image: body.image || null
      }
    })
    await purgeCatalogCache()
    return category
  } catch (error) {
    throw toHttpError(error, 'Dodavanje kategorije nije uspjelo')
  }
})
