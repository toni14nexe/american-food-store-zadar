import { createError, defineEventHandler, readBody } from 'h3'
import appConfig from '~/appConfig.json'
import { esc, mailFrom, mailHeader, mailTransport } from '~/server/utils/mail'
import { validateEmail } from '~/utils/validations'

export default defineEventHandler(async event => {
  const body = await readBody(event)
  const str = (value: unknown, max: number) =>
    typeof value === 'string' ? value.trim().slice(0, max) : ''
  const fullname = str(body?.fullname, 100)
  const email = str(body?.email, 120)
  const message = str(body?.message, 3000)

  if (!validateEmail(email) || message.length < 5)
    throw createError({ statusCode: 400, message: 'Unesite email i poruku' })

  await mailTransport().sendMail({
    from: mailFrom(),
    to: process.env.APP_EMAIL,
    replyTo: email,
    subject: `${appConfig.title} kontakt - ${email}`,
    html: `${mailHeader()}
      <h3>Kontakt</h3>
      <p>Korisnik: ${esc(fullname || '-')}</p>
      <p>Email: ${esc(email)}</p>
      <br/>
      <p>Poruka:</p>
      <p style="white-space: pre-line">${esc(message)}</p>`
  })

  return { message: 'Message is successfully send' }
})
