import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { text } from '~/server/utils/clubAdmin'

export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id')!
  const admin = requireAuthUser(event)
  const note = text(((await readBody(event)) ?? {}).note, 300, true, 'Razlog odbijanja')!

  const receipt = await prisma.receipt.findUnique({ where: { id } })
  const { count } = await prisma.receipt.updateMany({
    where: { id, status: 'pending' },
    data: { status: 'rejected', note, reviewedAt: new Date(), reviewedById: admin.userId }
  })
  if (!count || !receipt) throw createError({ statusCode: 409, message: 'Račun je već obrađen' })

  await prisma.notification.create({
    data: { userId: receipt.userId, title: 'Račun nije prihvaćen', body: note, link: '/club/racuni' }
  })
  return { ok: true }
})
