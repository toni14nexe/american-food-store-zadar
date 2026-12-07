import { createError, defineEventHandler, readBody } from 'h3'
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import { prisma } from '~/server/utils/prisma'
import appConfig from '~/appConfig.json'
import { esc, mailFrom, mailHeader, mailTransport } from '~/server/utils/mail'
import { validateEmail, validatePassword } from '~/utils/validations'

const ROLES = ['user', 'staff', 'admin'] as const
const text = (value: unknown) =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, 200) : null

// Admin only (see the auth middleware): creates an account and sends the
// verification email.
export default defineEventHandler(async event => {
  const body = (await readBody(event)) ?? {}
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const role = body.role ?? 'user'

  if (!validateEmail(email))
    throw createError({ statusCode: 400, message: 'Invalid email' })
  if (typeof body.password !== 'string' || !validatePassword(body.password))
    throw createError({ statusCode: 400, message: 'Password is too weak' })
  if (!ROLES.includes(role))
    throw createError({ statusCode: 400, message: 'Invalid role' })

  const verificationToken = crypto.randomBytes(32).toString('hex')
  const user = await prisma.user.create({
    data: {
      email,
      password: await bcrypt.hash(body.password, 10),
      role,
      firstname: text(body.firstname),
      lastname: text(body.lastname),
      mobile: text(body.mobile),
      country: text(body.country),
      place: text(body.place),
      address: text(body.address),
      verificationToken
    }
  })

  const verificationUrl = `${process.env.APP_BASE_URL}/club/potvrda?token=${verificationToken}`
  await mailTransport().sendMail({
    from: mailFrom(),
    to: user.email,
    subject: 'Potvrdite svoju email adresu',
    html: `${mailHeader()}
      <p>Bok ${esc(user.firstname)} ${esc(user.lastname)},</p>
      <p>Hvala na registraciji u ${esc(appConfig.title)}. Molimo vas potvrdite email otvaranjem linka:</p>
      <a href="${esc(verificationUrl)}">Potvrdite email</a>`
  })

  const { password, forgetPassHash, verificationToken: _token, ...safeUser } = user
  return safeUser
})
