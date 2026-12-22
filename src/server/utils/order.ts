import { createError } from 'h3'
import { prisma } from '~/server/utils/prisma'
import appConfig from '~/appConfig.json'
import { esc, mailFrom, mailHeader, mailTransport } from '~/server/utils/mail'
import { formatToDatetime } from '~/server/utils/formatDate'
import {
  validateAddress,
  validateCountry,
  validateEmail,
  validateMobileNumber,
  validateZipCode
} from '~/utils/validations'
import { countDiscountUse } from '~/server/utils/discount'
import { SHIPPING_OPTIONS, shippingAvailableFor, type ShippingOption } from '~/utils/shipping'

export const PAYMENT = appConfig.checkout.payments

export type Buyer = {
  buyerFullname: string
  buyerEmail: string
  buyerNumber: string
  buyerAddress: string
  buyerPlace: string
  buyerZipCode: string
  buyerCountry: string
  description: string
}

export type OrderLine = {
  id: string
  name: string
  price: number
  quantity: number
  totalPrice: number
  image?: string
  /** Unit price before a discount code, when one was used. */
  originalPrice?: number
}

export type OrderDiscount = { code: string; percent?: number; amount: number }

const round = (n: number) => Math.round(n * 100) / 100
const bad = (message: string) => createError({ statusCode: 400, message })

/** Finds the shipping option; with a postal code, also checks it serves that address. */
export function getShipping(value: unknown, zipCode?: string): ShippingOption {
  const option = SHIPPING_OPTIONS.find(o => o.value === value)
  if (!option) throw bad('Odaberite način dostave')
  if (zipCode !== undefined && !shippingAvailableFor(option, zipCode))
    throw bad(`${option.label} nije dostupna za poštanski broj ${zipCode}`)
  return option
}

/** Validates and normalises the buyer form; mirrors the checkout form rules. */
export function parseBuyer(input: any): Buyer {
  const str = (key: keyof Buyer, max = 120) => {
    const value = typeof input?.[key] === 'string' ? input[key].trim() : ''
    if (value.length > max) throw bad(`Polje ${key} je predugačko`)
    return value
  }
  const buyer: Buyer = {
    buyerFullname: str('buyerFullname'),
    buyerEmail: str('buyerEmail').toLowerCase(),
    buyerNumber: str('buyerNumber', 30),
    buyerAddress: str('buyerAddress'),
    buyerPlace: str('buyerPlace'),
    buyerZipCode: str('buyerZipCode', 12),
    buyerCountry: str('buyerCountry', 60),
    description: str('description', 300)
  }
  if (buyer.buyerFullname.length < 3) throw bad('Unesite ime i prezime')
  if (!validateEmail(buyer.buyerEmail)) throw bad('Unesite ispravnu email adresu')
  if (!buyer.buyerNumber || !validateMobileNumber(buyer.buyerNumber))
    throw bad('Unesite ispravan broj mobitela')
  if (!buyer.buyerAddress || !validateAddress(buyer.buyerAddress)) throw bad('Unesite ispravnu adresu')
  if (buyer.buyerPlace.length < 2) throw bad('Unesite ispravno mjesto')
  if (!buyer.buyerZipCode || !validateZipCode(buyer.buyerZipCode))
    throw bad('Unesite ispravan poštanski broj')
  if (!buyer.buyerCountry || !validateCountry(buyer.buyerCountry))
    throw bad('Unesite ispravan naziv države')
  return buyer
}

/**
 * Prices a cart from the database. Only product ids and quantities are taken
 * from the browser; names, prices and availability always come from here.
 */
export async function priceCart(items: unknown): Promise<OrderLine[]> {
  if (!Array.isArray(items) || !items.length || items.length > 100)
    throw bad('Košarica je prazna')

  const quantities = new Map<string, number>()
  for (const item of items) {
    const id = typeof item?.id === 'string' ? item.id : ''
    const quantity = Number(item?.quantity)
    if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 99)
      throw bad('Neispravna količina u košarici')
    quantities.set(id, (quantities.get(id) ?? 0) + quantity)
  }

  const products = await prisma.product.findMany({
    where: { id: { in: [...quantities.keys()] }, deletedAt: null }
  })

  return [...quantities].map(([id, quantity]) => {
    const product = products.find(p => p.id === id)
    if (!product) throw bad('Neki proizvod iz košarice više nije dostupan')
    if (product.available === false) throw bad(`${product.name} trenutno nije dostupan`)
    const price = Number(product.discountPrice ?? product.price)
    return {
      id,
      name: product.name,
      price,
      quantity,
      totalPrice: round(price * quantity),
      image: product.images[0]
    }
  })
}

export const linesTotal = (lines: OrderLine[]) =>
  round(lines.reduce((sum, line) => sum + line.totalPrice, 0))

export async function createOrder(args: {
  buyer: Buyer
  lines: OrderLine[]
  shipping: ShippingOption
  shippingPrice: number
  payment: string
  totalPrice: number
  discount?: OrderDiscount | null
}) {
  const order = await prisma.order.create({
    data: {
      ...args.buyer,
      description: args.buyer.description || null,
      list: args.lines,
      totalPrice: args.totalPrice,
      shipping: args.shipping.value,
      payment: args.payment,
      discountCode: args.discount?.code ?? null,
      discountAmount: args.discount?.amount ?? null
    }
  })
  if (args.discount) await countDiscountUse(args.discount.code)

  await sendOrderEmail(order, args.lines, args.shipping, args.shippingPrice).catch(error =>
    // The order exists (and may be paid); a mail outage must not lose it.
    console.error('Order email failed:', order.orderNumber, error)
  )
  return order
}

async function sendOrderEmail(
  order: any,
  lines: OrderLine[],
  shipping: ShippingOption,
  shippingPrice: number
) {
  const company = appConfig.companyData
  const items = lines
    .map(
      item => `
      <div style="margin-bottom: 10px; padding: 8px; border-bottom: 1px solid #eee;">
        <p><b>${esc(item.name)}</b></p>
        ${item.image ? `<img src="${esc(item.image)}" alt="" width="120" style="margin-top:5px;"/>` : ''}
        <p>Količina: ${item.quantity}</p>
        <p>Cijena: ${item.price.toFixed(2)} €${item.originalPrice && item.originalPrice !== item.price ? ` <s style="color:#888">${item.originalPrice.toFixed(2)} €</s>` : ''}</p>
        <p>Ukupno: ${item.totalPrice.toFixed(2)} €</p>
      </div>`
    )
    .join('')

  await mailTransport().sendMail({
    from: mailFrom(),
    to: [order.buyerEmail, process.env.APP_EMAIL!],
    subject: `${appConfig.title} narudžba ${order.orderNumber}`,
    html: `${mailHeader()}
      <h3>Narudžba ${order.orderNumber} je zaprimljena u ${esc(formatToDatetime(String(order.createdAt)))}.</h3>
      <br/>
      <b><p>Kupac</p></b>
      <p>Ime i prezime: ${esc(order.buyerFullname)}</p>
      <p>Email: ${esc(order.buyerEmail)}</p>
      <p>Mobitel: ${esc(order.buyerNumber || '-')}</p>
      <p>Adresa: ${esc(order.buyerAddress)}</p>
      <p>Mjesto: ${esc(order.buyerPlace)}</p>
      <p>Poštanski broj: ${esc(order.buyerZipCode)}</p>
      <p>Država: ${esc(order.buyerCountry)}</p>
      <p>Napomena: ${esc(order.description || '-')}</p>
      <br/>
      <b><p>Prodavač</p></b>
      <p>${esc(company.title)}</p>
      <p>Email: ${esc(company.email)}</p>
      <p>Mobitel: ${esc(company.telephone)}</p>
      <p>Adresa: ${[company.addressLine1, company.addressLine2, company.addressLine3].filter(Boolean).map(esc).join(', ')}</p>
      <p>Država: ${esc(company.country)}</p>
      <br/>
      <b><p>Dostava: ${esc(shipping.label)}${shippingPrice ? ` - ${shippingPrice.toFixed(2)} €` : ' - besplatno'}</p></b>
      <b><p>Plaćanje: ${esc(order.payment)}</p></b>
      <br/>
      <b><p>Narudžba</p></b>
      ${items}
      ${order.discountCode ? `<p>Kod za popust ${esc(order.discountCode)}: -${Number(order.discountAmount ?? 0).toFixed(2)} €</p>` : ''}
      <b><p>Ukupna cijena: ${Number(order.totalPrice).toFixed(2)} €</p></b>
      <br/>
      <a href="${esc(`${process.env.APP_BASE_URL}/narudzba/${order.id}`)}">Narudžba dostupna ovdje</a>`
  })
}
