import { defineEventHandler, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import appConfig from '~/appConfig.json'
import { esc, mailFrom, mailHeader, mailTransport } from '~/server/utils/mail'

// Same answer whether or not the account exists (see forget-password).
export default defineEventHandler(async event => {
  const body = await readBody(event)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const response = { message: 'If the account exists, a verification email has been sent' }

  const user = email ? await prisma.user.findUnique({ where: { email } }) : null
  if (!user || user.deletedAt || user.verified || !user.verificationToken) return response

  const verificationUrl = `${process.env.APP_BASE_URL}/club/potvrda?token=${user.verificationToken}`
  await mailTransport().sendMail({
    from: mailFrom(),
    to: user.email,
    subject: 'Potvrdite svoju email adresu',
    html: `${mailHeader()}
      <p>Bok ${esc(user.firstname)} ${esc(user.lastname)},</p>
      <p>Hvala na registraciji u ${esc(appConfig.title)}. Molimo vas potvrdite email otvaranjem linka:</p>
      <a href="${esc(verificationUrl)}">Potvrdite email</a>`
  })

  return response
})
