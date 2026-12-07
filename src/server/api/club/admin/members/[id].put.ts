import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { forgetAuthAccount, requireAuthUser } from '~/server/utils/auth'
import { date, text } from '~/server/utils/clubAdmin'

/** Admin edits a member: name, phone, birthday and role (member / staff). */
export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id')!
  const me = requireAuthUser(event)
  const body = (await readBody(event)) ?? {}
  const data: Record<string, unknown> = {}

  if ('firstname' in body) data.firstname = text(body.firstname, 60, true, 'Ime')
  if ('lastname' in body) data.lastname = text(body.lastname, 60, true, 'Prezime')
  if ('mobile' in body) data.mobile = text(body.mobile, 30)
  if ('birthday' in body) data.birthday = date(body.birthday, 'Datum rođenja')
  if ('role' in body) {
    if (!['user', 'staff'].includes(body.role))
      throw createError({ statusCode: 400, message: 'Uloga može biti član ili djelatnik' })
    if (id === me.userId) throw createError({ statusCode: 400, message: 'Ne možete promijeniti vlastitu ulogu' })
    const target = await prisma.user.findUnique({ where: { id }, select: { role: true } })
    if (target?.role === 'admin')
      throw createError({ statusCode: 400, message: 'Ulogu administratora nije moguće mijenjati ovdje' })
    data.role = body.role
  }

  await prisma.user.update({ where: { id }, data: { ...data, updatedAt: new Date() } })
  forgetAuthAccount(id)
  return { ok: true }
})
