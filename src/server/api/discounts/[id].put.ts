import { defineEventHandler, getRouterParam, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { purgeCatalogCache } from '~/server/utils/cdn'
import { toHttpError, userError } from '~/server/utils/dbError'
import { parseDiscountCode } from '~/server/utils/discount'

export default defineEventHandler(async event => {
  const data = parseDiscountCode(await readBody(event))
  try {
    const discount = await prisma.discountCode.update({
      where: { id: getRouterParam(event, 'id')! },
      data
    })
    await purgeCatalogCache()
    return discount
  } catch (error) {
    if ((error as { code?: string })?.code === 'P2002')
      throw userError(409, `Kod ${data.code} već postoji`)
    throw toHttpError(error, 'Spremanje koda nije uspjelo')
  }
})
