import nodemailer from 'nodemailer'
import { encode } from 'html-entities'
import appConfig from '~/appConfig.json'

/** Escapes user-provided text before it goes into an HTML email. */
export const esc = (value: unknown) => encode(String(value ?? ''))

export function mailTransport() {
  if (process.env.MAIL_DISABLED === 'true') {
    const transport = nodemailer.createTransport({ jsonTransport: true })
    return {
      sendMail: async (options: nodemailer.SendMailOptions) => {
        console.info('[mail disabled]', options.to, '·', options.subject)
        return transport.sendMail(options)
      }
    }
  }
  return nodemailer.createTransport({
    service: process.env.APP_EMAIL_HOST === 'smtp.zoho.eu' ? undefined : 'gmail',
    host: process.env.APP_EMAIL_HOST,
    port: 465,
    secure: true,
    auth: { user: process.env.APP_EMAIL, pass: process.env.APP_EMAIL_PASSWORD }
  })
}

export const mailFrom = () => `"${appConfig.title}" <${process.env.APP_EMAIL}>`

export const mailHeader = () =>
  `<a href="${esc(process.env.APP_BASE_URL)}" style="text-decoration: none"><h1 style="background-color: ${appConfig.mainColor}; color: white; width: fit-content; padding: 0 15px 0 14px; border-radius: 4px">${esc(appConfig.title)}</h1></a>`
