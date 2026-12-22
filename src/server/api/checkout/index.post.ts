import { defineEventHandler, getHeader, readBody } from 'h3'
import appConfig from '~/appConfig.json'
import { useStripe, SESSION_SOURCE } from '~/server/utils/stripe'
import { getShipping, linesTotal, parseBuyer, priceCart } from '~/server/utils/order'
import { shippingCost } from '~/utils/shipping'
import { discountCart } from '~/server/utils/discount'
import { loadAuthAccount, verifyAuthToken } from '~/server/utils/auth'

/** The signed-in, verified American Club member placing the order, if any. */
async function clubMemberId(token: string | undefined) {
  const claims = verifyAuthToken(token)
  if (!claims) return undefined
  const account = await loadAuthAccount(claims.userId)
  return account && account.verified && !account.deletedAt ? account.id : undefined
}

/**
 * Starts a card payment. The amount is computed here from database prices;
 * the cart and buyer details travel inside the Stripe session, so the order
 * can later be created only from a payment Stripe confirms.
 */
export default defineEventHandler(async event => {
  const body = await readBody(event)
  const buyer = parseBuyer(body?.buyer)
  const shipping = getShipping(body?.shipping, buyer.buyerZipCode)
  const { lines, discount } = await discountCart(await priceCart(body?.items), body?.discountCode)
  const shippingPrice = shippingCost(shipping, linesTotal(lines))
  const base = process.env.APP_BASE_URL
  const memberId = await clubMemberId(
    getHeader(event, 'authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]
  )

  const session = await useStripe().checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    customer_email: buyer.buyerEmail,
    locale: 'hr',
    line_items: [
      ...lines.map(line => ({
        quantity: line.quantity,
        price_data: {
          currency: 'eur',
          unit_amount: Math.round(line.price * 100),
          product_data: {
            name: line.name,
            images: line.image ? [line.image] : undefined,
            metadata: {
              productId: line.id,
              ...(line.originalPrice ? { originalPrice: String(line.originalPrice) } : {})
            }
          }
        }
      })),
      ...(shippingPrice > 0
        ? [{
            quantity: 1,
            price_data: {
              currency: 'eur',
              unit_amount: Math.round(shippingPrice * 100),
              product_data: { name: `Dostava: ${shipping.label}`, metadata: { shipping: shipping.value } }
            }
          }]
        : [])
    ],
    metadata: {
      source: SESSION_SOURCE,
      shipping: shipping.value,
      ...buyer,
      ...(memberId ? { clubUserId: memberId } : {}),
      ...(discount ? { discountCode: discount.code } : {})
    },
    ...(discount
      ? {
          custom_text: {
            submit: {
              message: `Cijene proizvoda uključuju popust ${discount.percent}% (kod ${discount.code}, −${discount.amount.toFixed(2).replace('.', ',')} €).`
            }
          }
        }
      : {}),
    payment_intent_data: { description: `${appConfig.title} – ${buyer.buyerFullname}` },
    success_url: `${base}/check-stripe-payment?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/kosarica`
  })

  return { id: session.id, url: session.url, total: linesTotal(lines) + shippingPrice }
})
