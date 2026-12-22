import { defineEventHandler, readBody } from 'h3'
import { findUsableDiscount, publicDiscount } from '~/server/utils/discount'

/**
 * Checks a code the buyer typed at checkout. The order endpoints check it
 * again; this only lets the cart show the discount before paying.
 */
export default defineEventHandler(async event => {
  const body = await readBody(event)
  const total = Number(body?.total)
  const discount = await findUsableDiscount(body?.code, Number.isFinite(total) ? total : 0)
  return publicDiscount(discount)
})
