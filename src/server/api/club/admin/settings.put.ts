import { defineEventHandler, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { int } from '~/server/utils/clubAdmin'

export default defineEventHandler(async event => {
  const body = (await readBody(event)) ?? {}
  const data = {
    signupBonus: int(body.signupBonus, 0, 100_000, 'Bodovi za učlanjenje'),
    pointsPerEuro: int(body.pointsPerEuro, 1, 1000, 'Bodovi po euru'),
    pointsValidMonths: int(body.pointsValidMonths, 1, 120, 'Trajanje bodova'),
    birthdayBonus: int(body.birthdayBonus, 0, 100_000, 'Rođendanski bodovi'),
    couponValidDays: int(body.couponValidDays, 1, 365, 'Trajanje kupona'),
    receiptMaxAgeDays: int(body.receiptMaxAgeDays, 1, 365, 'Rok za predaju računa')
  }
  return prisma.clubSettings.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data })
})
