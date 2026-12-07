import { defineEventHandler, readBody } from 'h3'
import crypto from 'crypto'
import { prisma } from '~/server/utils/prisma'
import { esc, mailFrom, mailHeader, mailTransport } from '~/server/utils/mail'

// Always answers the same way so the endpoint cannot be used to find out
// which email addresses have an account.
export default defineEventHandler(async event => {
  const body = await readBody(event)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const response = { message: 'If the account exists, a reset email has been sent' }

  const user = email ? await prisma.user.findUnique({ where: { email } }) : null
  if (!user || user.deletedAt) return response

  const forgetPassHash = crypto.randomBytes(32).toString('hex')
  await prisma.user.update({ where: { id: user.id }, data: { forgetPassHash } })

  const resetUrl = `${process.env.APP_BASE_URL}/club/nova-lozinka?token=${forgetPassHash}`
  await mailTransport().sendMail({
    from: mailFrom(),
    to: user.email,
    subject: 'Promijenite svoju lozinku',
    html: `${mailHeader()}
      <p>Bok ${esc(user.firstname)} ${esc(user.lastname)},</p>
      <p>Zatražili ste promjenu lozinke. Lozinku možete promijeniti otvaranjem linka:</p>
      <a href="${esc(resetUrl)}">Promijenite lozinku</a>
      <p>Ako niste vi zatražili promjenu, zanemarite ovu poruku.</p>`
  })

  return response
})
