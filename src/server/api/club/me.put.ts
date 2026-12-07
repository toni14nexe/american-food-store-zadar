import { createError, defineEventHandler, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { requireAuthUser } from '~/server/utils/auth'
import { validateMobileNumber } from '~/utils/validations'

/**
 * Updates the member's profile. The birthday can only be set once (it grants
 * a yearly gift); afterwards the shop can correct it on request.
 */
export default defineEventHandler(async event => {
  const { userId } = requireAuthUser(event)
  const body = (await readBody(event)) ?? {}
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } })
  const data: Record<string, unknown> = {}

  for (const key of ['firstname', 'lastname'] as const) {
    if (key in body) {
      const value = typeof body[key] === 'string' ? body[key].trim().slice(0, 60) : ''
      if (!value) throw createError({ statusCode: 400, message: 'Unesite ime i prezime' })
      data[key] = value
    }
  }
  if ('mobile' in body) {
    const mobile = typeof body.mobile === 'string' ? body.mobile.trim().slice(0, 30) : ''
    if (mobile && !validateMobileNumber(mobile))
      throw createError({ statusCode: 400, message: 'Neispravan broj mobitela' })
    data.mobile = mobile || null
  }
  if ('marketingConsent' in body) data.marketingConsent = body.marketingConsent === true
  if (body.birthday && !user.birthday) {
    const birthday = new Date(`${String(body.birthday).slice(0, 10)}T00:00:00Z`)
    if (Number.isNaN(birthday.getTime()) || birthday > new Date() || birthday.getUTCFullYear() < 1900)
      throw createError({ statusCode: 400, message: 'Neispravan datum rođenja' })
    data.birthday = birthday
  }

  await prisma.user.update({ where: { id: userId }, data: { ...data, updatedAt: new Date() } })
  return { ok: true }
})
