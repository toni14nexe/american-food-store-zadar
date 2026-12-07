import { createError, defineEventHandler, readBody } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { text } from '~/server/utils/clubAdmin'
import { esc, mailFrom, mailHeader, mailTransport } from '~/server/utils/mail'

/**
 * Sends a notification to every member in the app. With `sendEmail`, it is
 * also emailed, but only to members who agreed to receive news.
 */
export default defineEventHandler(async event => {
  const body = (await readBody(event)) ?? {}
  const title = text(body.title, 120, true, 'Naslov')!
  const message = text(body.body, 2000, true, 'Poruka')!
  const link = text(body.link, 300)
  if (link && !link.startsWith('/') && !link.startsWith('https://'))
    throw createError({ statusCode: 400, message: 'Poveznica mora počinjati s / ili https://' })

  const notification = await prisma.notification.create({ data: { title, body: message, link } })

  let emailed = 0
  if (body.sendEmail === true) {
    const recipients = await prisma.user.findMany({
      where: { role: 'user', verified: true, deletedAt: null, marketingConsent: true },
      select: { email: true, firstname: true }
    })
    const base = process.env.APP_BASE_URL
    const href = link ? (link.startsWith('/') ? `${base}${link}` : link) : `${base}/club`
    const transport = mailTransport()
    for (const member of recipients) {
      try {
        await transport.sendMail({
          from: mailFrom(),
          to: member.email,
          subject: `American Club: ${title}`,
          html: `${mailHeader()}
            <p>Bok ${esc(member.firstname)},</p>
            <h2>${esc(title)}</h2>
            <p style="white-space:pre-line">${esc(message)}</p>
            <p><a href="${esc(href)}">Otvori American Club</a></p>
            <p style="color:#888;font-size:12px">Ovu poruku primate jer ste u American Clubu pristali na obavijesti. Odjaviti se možete u svom profilu.</p>`
        })
        emailed++
      } catch (error) {
        console.error('Club newsletter email failed:', error)
      }
    }
  }
  return { notification, emailed }
})
