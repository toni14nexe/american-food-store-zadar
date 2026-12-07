import { createError, defineEventHandler, getQuery } from 'h3'
import { calculateReceiptPoints } from '~/server/utils/club'

/** Points a receipt would earn, with the promotions that apply. */
export default defineEventHandler(async event => {
  const query = getQuery(event)
  const amount = Number(query.amount)
  const purchasedAt = new Date(String(query.purchasedAt))
  if (!(amount > 0) || Number.isNaN(purchasedAt.getTime()))
    throw createError({ statusCode: 400, message: 'Unesite iznos i vrijeme kupnje' })
  return calculateReceiptPoints(amount, purchasedAt)
})
