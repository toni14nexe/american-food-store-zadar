import { createError, defineEventHandler, readBody } from 'h3'
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import { prisma } from '~/server/utils/prisma'
import appConfig from '~/appConfig.json'
import { esc, mailFrom, mailHeader, mailTransport } from '~/server/utils/mail'
import { validateEmail, validatePassword } from '~/utils/validations'

const name = (value: unknown) =>
  typeof value === 'string' ? value.trim().slice(0, 60) : ''

/**
 * Member sign-up. The welcome points are granted when the email address is
 * confirmed, so throwaway addresses cannot farm them.
 */
export default defineEventHandler(async event => {
  const body = (await readBody(event)) ?? {}
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const firstname = name(body.firstname)
  const lastname = name(body.lastname)

  if (!firstname || !lastname) throw createError({ statusCode: 400, message: 'Unesite ime i prezime' })
  if (!validateEmail(email)) throw createError({ statusCode: 400, message: 'Unesite ispravnu email adresu' })
  if (typeof body.password !== 'string' || !validatePassword(body.password))
    throw createError({ statusCode: 400, message: 'Lozinka mora imati najmanje 8 znakova, veliko i malo slovo, broj i poseban znak' })
  if (body.acceptTerms !== true)
    throw createError({ statusCode: 400, message: 'Potrebno je prihvatiti pravila programa' })

  let birthday: Date | null = null
  if (body.birthday) {
    birthday = new Date(`${String(body.birthday).slice(0, 10)}T00:00:00Z`)
    const year = birthday.getUTCFullYear()
    if (Number.isNaN(birthday.getTime()) || year < 1900 || birthday > new Date())
      throw createError({ statusCode: 400, message: 'Neispravan datum rođenja' })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  // Same answer for an existing address, so the form cannot be used to find
  // out who is a member; an unverified owner simply gets a fresh email.
  if (existing && (existing.verified || existing.deletedAt)) return { ok: true }

  const verificationToken = crypto.randomBytes(32).toString('hex')
  const data = {
    firstname,
    lastname,
    password: await bcrypt.hash(body.password, 10),
    birthday,
    marketingConsent: body.marketingConsent === true,
    verificationToken
  }
  const user = existing
    ? await prisma.user.update({ where: { id: existing.id }, data })
    : await prisma.user.create({ data: { ...data, email, role: 'user' } })

  const url = `${process.env.APP_BASE_URL}/club/potvrda?token=${verificationToken}`
  await mailTransport().sendMail({
    from: mailFrom(),
    to: user.email,
    subject: 'Dobrodošli u American Club – potvrdite email',
    html: `${mailHeader()}
      <p>Bok ${esc(user.firstname)},</p>
      <p>hvala što ste se učlanili u <b>American Club</b> trgovine ${esc(appConfig.title)}!</p>
      <p>Potvrdite svoju email adresu i odmah dobivate poklon bodove:</p>
      <p><a href="${esc(url)}" style="display:inline-block;background:${appConfig.mainColor};color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Potvrdi email</a></p>`
  })

  return { ok: true }
})
