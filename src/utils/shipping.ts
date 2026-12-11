import appConfig from '~/appConfig.json'

/** Shared by the checkout form and the server, so both price shipping alike. */
export type ShippingOption = {
  value: string
  label: string
  description: string
  price: number
  allowsCash: boolean
  /** Postal codes the option is limited to; empty means everywhere. */
  zipCodes: string[]
}

export const SHIPPING_OPTIONS: ShippingOption[] = appConfig.checkout.shipping

/** Products total from which paid shipping becomes free. */
export const FREE_SHIPPING_FROM = appConfig.checkout.freeShippingFrom

const normaliseZip = (zip: string) => zip.replace(/\s+/g, '')

export function shippingAvailableFor(option: ShippingOption, zipCode: string) {
  return !option.zipCodes.length || option.zipCodes.includes(normaliseZip(zipCode))
}

export function shippingCost(option: ShippingOption, productsTotal: number) {
  if (!option.price || productsTotal >= FREE_SHIPPING_FROM) return 0
  return option.price
}
