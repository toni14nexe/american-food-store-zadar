import { createError, defineEventHandler, readBody } from 'h3'
import type Stripe from 'stripe'
import { prisma } from '~/server/utils/prisma'
import { useStripe, SESSION_SOURCE } from '~/server/utils/stripe'
import {
  PAYMENT,
  createOrder,
  getShipping,
  linesTotal,
  parseBuyer,
  priceCart,
  type OrderLine
} from '~/server/utils/order'
import { shippingCost } from '~/utils/shipping'
import { awardPoints, calculateReceiptPoints } from '~/server/utils/club'
import { discountCart } from '~/server/utils/discount'

// Sessions currently being turned into orders by this server instance, so a
// double submit does not create the order twice.
const inProgress = new Set<string>()

/**
 * Places an order.
 * - `{ sessionId }`: card payment. The order is built from what Stripe says
 *   was paid; each payment creates at most one order.
 * - `{ items, shipping, buyer }`: cash on pickup, priced from the database.
 */
export default defineEventHandler(async event => {
  const body = await readBody(event)
  if (typeof body?.sessionId === 'string') return orderFromStripe(body.sessionId)

  const buyer = parseBuyer(body?.buyer)
  const shipping = getShipping(body?.shipping, buyer.buyerZipCode)
  if (!shipping.allowsCash)
    throw createError({ statusCode: 400, message: 'Pouzeće je moguće samo uz osobno preuzimanje' })

  const { lines, discount } = await discountCart(await priceCart(body?.items), body?.discountCode)
  const shippingPrice = shippingCost(shipping, linesTotal(lines))
  return createOrder({
    buyer,
    lines,
    shipping,
    shippingPrice,
    payment: PAYMENT.cash,
    totalPrice: linesTotal(lines) + shippingPrice,
    discount
  })
})

async function orderFromStripe(sessionId: string) {
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId))
    throw createError({ statusCode: 400, message: 'Neispravna sesija plaćanja' })
  if (inProgress.has(sessionId))
    throw createError({ statusCode: 409, message: 'Narudžba se već obrađuje' })

  inProgress.add(sessionId)
  try {
    const stripe = useStripe()
    const session = await stripe.checkout.sessions
      .retrieve(sessionId, { expand: ['payment_intent'] })
      .catch(() => {
        throw createError({ statusCode: 400, message: 'Neispravna sesija plaćanja' })
      })
    if (session.metadata?.source !== SESSION_SOURCE)
      throw createError({ statusCode: 400, message: 'Neispravna sesija plaćanja' })
    if (session.payment_status !== 'paid')
      throw createError({ statusCode: 402, message: 'Plaćanje nije dovršeno' })

    const intent = session.payment_intent as Stripe.PaymentIntent | null
    if (!intent) throw createError({ statusCode: 402, message: 'Plaćanje nije dovršeno' })

    // Already turned into an order (page refresh, back button…): return it.
    const existingId = intent.metadata?.orderId
    if (existingId) {
      const existing = await prisma.order.findUnique({ where: { id: existingId } })
      if (existing) return existing
    }

    const items = await stripe.checkout.sessions
      .listLineItems(sessionId, { limit: 100, expand: ['data.price.product'] })
      .autoPagingToArray({ limit: 200 })

    // The shipping line is the only one without a product id.
    const shippingPrice =
      items
        .filter(item => !(item.price?.product as Stripe.Product | undefined)?.metadata?.productId)
        .reduce((sum, item) => sum + item.amount_total, 0) / 100

    const lines: OrderLine[] = items.flatMap(item => {
      const product = item.price?.product as Stripe.Product | undefined
      const productId = product?.metadata?.productId
      if (!productId) return [] // shipping line
      const quantity = item.quantity ?? 1
      const originalPrice = Number(product.metadata?.originalPrice)
      return [{
        id: productId,
        name: product.name,
        price: (item.price?.unit_amount ?? 0) / 100,
        quantity,
        totalPrice: item.amount_total / 100,
        image: product.images?.[0],
        ...(originalPrice > 0 ? { originalPrice } : {})
      }]
    })

    // The discount was checked when the session was created; the buyer has
    // paid the discounted prices, so the order keeps them even if the code
    // has expired since.
    const discountCode = session.metadata?.discountCode
    const discount = discountCode
      ? {
          code: discountCode,
          amount:
            Math.round(
              lines.reduce(
                (sum, line) => sum + ((line.originalPrice ?? line.price) - line.price) * line.quantity,
                0
              ) * 100
            ) / 100
        }
      : null

    const order = await createOrder({
      buyer: parseBuyer(session.metadata),
      lines,
      shipping: getShipping(session.metadata?.shipping),
      shippingPrice,
      payment: PAYMENT.card,
      totalPrice: (session.amount_total ?? 0) / 100,
      discount
    })

    await stripe.paymentIntents.update(intent.id, {
      metadata: { orderId: order.id, orderNumber: String(order.orderNumber) }
    })

    // A signed-in American Club member earns points for the products paid
    // (not shipping), like for a receipt from the shop. Runs once per payment:
    // a repeated request returns the existing order above.
    const memberId = session.metadata?.clubUserId
    if (memberId) {
      const productsTotal = lines.reduce((sum, line) => sum + line.totalPrice, 0)
      try {
        const { points } = await calculateReceiptPoints(productsTotal, order.createdAt)
        await awardPoints(prisma, {
          userId: memberId,
          points,
          type: 'order',
          description: `Webshop narudžba #${order.orderNumber}`
        })
      } catch (error) {
        // The order is paid and saved; points can still be added by hand.
        console.error('Club points for order failed:', order.orderNumber, error)
      }
    }
    return order
  } finally {
    inProgress.delete(sessionId)
  }
}
