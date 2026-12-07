import type { Product } from '~/types/webshop'

const priceFormatter = new Intl.NumberFormat('hr-HR', {
  style: 'currency',
  currency: 'EUR'
})

export function formatPrice(value: number | string | null | undefined) {
  return priceFormatter.format(Number(value ?? 0))
}

/** Price the customer actually pays (discount if present). */
export function finalPrice(product: Pick<Product, 'price' | 'discountPrice'>) {
  return Number(product.discountPrice ?? product.price ?? 0)
}

export function discountPercent(
  product: Pick<Product, 'price' | 'discountPrice'>
) {
  if (!product.discountPrice || !product.price) return 0
  return Math.round(
    (1 - Number(product.discountPrice) / Number(product.price)) * 100
  )
}

export function categoryPath(categoryName: string) {
  return `/webshop/${encodeURIComponent(categoryName)}`
}

export function productPath(product: {
  id: string | String
  productCategory?: { name: string | String } | null
}) {
  const category = product.productCategory?.name ?? 'proizvodi'
  return `${categoryPath(String(category))}/${product.id}`
}

/**
 * Adds Cloudinary delivery transformations (auto format/quality + width)
 * so product photos are served as small WebP/AVIF files.
 */
export function cldImage(url: string | String | null | undefined, width = 800) {
  if (!url) return ''
  const src = String(url)
  if (!src.includes('res.cloudinary.com') || !src.includes('/upload/'))
    return src
  if (/\/upload\/[^/]*(f_auto|w_\d+)/.test(src)) return src
  return src.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${width}/`)
}

export function plainText(html: string | String | null | undefined) {
  return String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|\u00A0/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function excerpt(text: string, max = 160) {
  if (text.length <= max) return text
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`
}
