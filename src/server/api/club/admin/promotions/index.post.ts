import { defineEventHandler, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { parsePromotion } from '~/server/utils/clubAdmin'

export default defineEventHandler(async event =>
  prisma.promotion.create({ data: parsePromotion(await readBody(event)) })
)
