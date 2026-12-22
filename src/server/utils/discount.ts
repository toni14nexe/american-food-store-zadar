import { createError } from 'h3'
import type { DiscountCode } from '@prisma/client'
import { prisma } from '~/server/utils/prisma'
import { date, int, text } from '~/server/utils/clubAdmin'
import type { OrderLine } from '~/server/utils/order'

const bad = (message: string) => createError({ statusCode: 400, message })
const round = (n: number) => Math.round(n * 100) / 100
const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} €`

const CODE = /^[A-Z0-9_-]{3,30}$/

export const normaliseCode = (value: unknown) =>
  typeof value === 'string' ? value.trim().toUpperCase() : ''

/** What the checkout and the site banner need to know about a code. */
export const publicDiscount = (d: DiscountCode) => ({
  code: d.code,
  percent: d.percent,
  minAmount: d.minAmount === null ? null : Number(d.minAmount),
  validTo: d.validTo
})

/**
 * Finds a code a buyer may use right now for a cart with these products,
 * or explains why not (the message is shown to the buyer).
 */
export async function findUsableDiscount(input: unknown, productsTotal: number, now = new Date()) {
  const code = normaliseCode(input)
  const discount = code && CODE.test(code) ? await prisma.discountCode.findUnique({ where: { code } }) : null
  if (!discount || !discount.active) throw bad('Kod za popust ne postoji')
  if (discount.validFrom > now) throw bad('Kod za popust još ne vrijedi')
  if (discount.validTo < now) throw bad('Kod za popust je istekao')
  if (discount.maxUses !== null && discount.usedCount >= discount.maxUses)
    throw bad('Kod za popust je već iskorišten')
  if (discount.minAmount !== null && productsTotal < Number(discount.minAmount))
    throw bad(`Kod vrijedi za narudžbe od ${euro(Number(discount.minAmount))} (bez dostave)`)
  return discount
}

/**
 * Takes the percentage off every product line. Unit prices are rounded to the
 * cent, so the lines add up to exactly what the buyer pays (also at Stripe).
 */
export function applyDiscount(lines: OrderLine[], percent: number) {
  const discounted = lines.map(line => {
    const price = round((line.price * (100 - percent)) / 100)
    return { ...line, originalPrice: line.price, price, totalPrice: round(price * line.quantity) }
  })
  const before = lines.reduce((sum, line) => sum + line.totalPrice, 0)
  const after = discounted.reduce((sum, line) => sum + line.totalPrice, 0)
  return { lines: discounted, amount: round(before - after) }
}

/** Applies the buyer's code, if they entered one, to a cart priced by priceCart. */
export async function discountCart(lines: OrderLine[], input: unknown) {
  if (!normaliseCode(input)) return { lines, discount: null }
  const productsTotal = lines.reduce((sum, line) => sum + line.totalPrice, 0)
  const discount = await findUsableDiscount(input, productsTotal)
  const result = applyDiscount(lines, discount.percent)
  return {
    lines: result.lines,
    discount: { code: discount.code, percent: discount.percent, amount: result.amount }
  }
}

/** Counts one use of a code once its order exists. Never fails the order. */
export async function countDiscountUse(code: string) {
  try {
    await prisma.discountCode.updateMany({ where: { code }, data: { usedCount: { increment: 1 } } })
  } catch (error) {
    console.error('Discount use count failed:', code, error)
  }
}

/** Validates the backoffice form. */
export function parseDiscountCode(body: any) {
  const code = normaliseCode(body?.code)
  if (!CODE.test(code))
    throw bad('Kod: 3 do 30 znakova, samo slova bez kvačica, brojke, - i _')
  const validFrom = date(body?.validFrom, 'Početak', true)!
  const validTo = date(body?.validTo, 'Kraj', true)!
  if (validTo <= validFrom) throw bad('Kraj mora biti nakon početka')

  let minAmount: number | null = null
  if (body?.minAmount !== null && body?.minAmount !== undefined && body?.minAmount !== '') {
    minAmount = Number(body.minAmount)
    if (!(minAmount > 0 && minAmount < 100_000)) throw bad('Minimalni iznos mora biti veći od 0')
  }
  const maxUses =
    body?.maxUses === null || body?.maxUses === undefined || body?.maxUses === ''
      ? null
      : int(body.maxUses, 1, 1_000_000, 'Broj korištenja')

  return {
    code,
    percent: int(body?.percent, 1, 90, 'Popust (%)'),
    description: text(body?.description, 300, false, 'Opis'),
    validFrom,
    validTo,
    minAmount,
    maxUses,
    active: body?.active !== false,
    showBanner: body?.showBanner === true
  }
}
