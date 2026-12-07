import { defineEventHandler, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { parseReward } from '~/server/utils/clubAdmin'

export default defineEventHandler(async event =>
  prisma.reward.create({ data: parseReward(await readBody(event)) })
)
