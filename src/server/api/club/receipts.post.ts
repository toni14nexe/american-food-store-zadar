import { createError, defineEventHandler, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { getClubSettings } from '~/server/utils/club'

const MAX_PER_DAY = 5

/**
 * A member submits a photo of a fiscal receipt. The fiscal code from the
 * receipt's QR code (when it could be read) makes duplicates impossible; the
 * shop then reviews the receipt and the points are granted on approval.
 */
export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  const body = (await readBody(event)) ?? {}
  const settings = await getClubSettings()

  const image = typeof body.image === 'string' ? body.image : ''
  const cloud = process.env.CLOUDINARY_CLOUD_NAME
  if (!image.startsWith(`https://res.cloudinary.com/${cloud}/`))
    throw createError({ statusCode: 400, message: 'Fotografija računa nije učitana' })

  const amount = Number(body.amount)
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000)
    throw createError({ statusCode: 400, message: 'Unesite iznos s računa' })

  const purchasedAt = new Date(body.purchasedAt)
  const maxAge = settings.receiptMaxAgeDays * 86_400_000
  if (Number.isNaN(purchasedAt.getTime()) || purchasedAt.getTime() > Date.now() + 3_600_000)
    throw createError({ statusCode: 400, message: 'Unesite datum i vrijeme s računa' })
  if (Date.now() - purchasedAt.getTime() > maxAge)
    throw createError({ statusCode: 400, message: `Račun je stariji od ${settings.receiptMaxAgeDays} dana i više se ne može predati` })

  const fiscalCode =
    typeof body.fiscalCode === 'string' && /^[A-Za-z0-9-]{20,64}$/.test(body.fiscalCode.trim())
      ? body.fiscalCode.trim().toLowerCase()
      : null
  if (fiscalCode && (await prisma.receipt.findUnique({ where: { fiscalCode } })))
    throw createError({ statusCode: 409, message: 'Ovaj račun je već predan' })

  const today = await prisma.receipt.count({
    where: { userId, createdAt: { gte: new Date(Date.now() - 86_400_000) } }
  })
  if (today >= MAX_PER_DAY)
    throw createError({ statusCode: 429, message: 'Danas ste predali najviše računa. Pokušajte sutra.' })

  return prisma.receipt.create({
    data: { userId, image, fiscalCode, amount, purchasedAt },
    select: { id: true, status: true, createdAt: true }
  })
})
