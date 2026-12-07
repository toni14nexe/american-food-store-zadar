import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { awardPoints, calculateReceiptPoints } from '~/server/utils/club'
import { date } from '~/server/utils/clubAdmin'

const formatEur = (n: number) => n.toLocaleString('hr-HR', { style: 'currency', currency: 'EUR' })

/**
 * Approves a receipt. The admin confirms (or corrects) the amount and time
 * from the photo; points follow from them and the promotions of that moment.
 */
export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id')!
  const admin = requireAuthUser(event)
  const body = (await readBody(event)) ?? {}
  const amount = Number(body.amount)
  if (!(amount > 0 && amount <= 10_000)) throw createError({ statusCode: 400, message: 'Unesite iznos računa' })
  const purchasedAt = date(body.purchasedAt, 'Vrijeme kupnje', true)!
  const fiscalCode =
    typeof body.fiscalCode === 'string' && body.fiscalCode.trim() ? body.fiscalCode.trim().toLowerCase() : undefined

  const { points, applied } = await calculateReceiptPoints(amount, purchasedAt)

  return prisma.$transaction(async tx => {
    const claimed = await tx.receipt.updateMany({
      where: { id, status: 'pending' },
      data: {
        status: 'approved', amount, purchasedAt, points, reviewedAt: new Date(), reviewedById: admin.userId,
        ...(fiscalCode ? { fiscalCode } : {})
      }
    })
    if (!claimed.count) throw createError({ statusCode: 409, message: 'Račun je već obrađen' })
    const receipt = await tx.receipt.findUniqueOrThrow({ where: { id } })

    const promo = applied.length ? ` (${applied.map(a => a.title).join(', ')})` : ''
    await awardPoints(tx, {
      userId: receipt.userId,
      points,
      type: 'receipt',
      description: `Račun ${formatEur(amount)}${promo}`,
      receiptId: id,
      createdById: admin.userId
    })
    await tx.notification.create({
      data: {
        userId: receipt.userId,
        title: `+${points} bodova 🎉`,
        body: `Vaš račun od ${formatEur(amount)} je potvrđen.${promo ? ` Uračunata akcija${promo}.` : ''}`,
        link: '/club/racuni'
      }
    })
    return { ok: true, points, applied }
  }).catch(error => {
    if (error?.code === 'P2002') throw createError({ statusCode: 409, message: 'Račun s tim fiskalnim kodom već postoji' })
    throw error
  })
})
