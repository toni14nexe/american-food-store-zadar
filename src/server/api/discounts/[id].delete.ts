import { defineEventHandler, getRouterParam } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { purgeCatalogCache } from '~/server/utils/cdn'
import { toHttpError } from '~/server/utils/dbError'

// Orders keep their own copy of the code and the amount, so a code can be
// deleted outright.
export default defineEventHandler(async event => {
  try {
    await prisma.discountCode.delete({ where: { id: getRouterParam(event, 'id')! } })
    await purgeCatalogCache()
    return { ok: true }
  } catch (error) {
    throw toHttpError(error, 'Brisanje koda nije uspjelo')
  }
})
