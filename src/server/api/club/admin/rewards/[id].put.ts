import { defineEventHandler, getRouterParam, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { parseReward } from '~/server/utils/clubAdmin'

// Existing coupons keep the title and points they were issued with.
export default defineEventHandler(async event =>
  prisma.reward.update({
    where: { id: getRouterParam(event, 'id')! },
    data: parseReward(await readBody(event))
  })
)
