import { defineEventHandler, getRouterParam, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { parsePromotion } from '~/server/utils/clubAdmin'

export default defineEventHandler(async event =>
  prisma.promotion.update({
    where: { id: getRouterParam(event, 'id')! },
    data: parsePromotion(await readBody(event))
  })
)
