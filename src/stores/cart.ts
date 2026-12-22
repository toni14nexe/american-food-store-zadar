import { defineStore } from 'pinia'

export type CartItem = {
  id: string
  name: string
  price: number
  quantity: number
  totalPrice: number
  image?: string
  url?: string
}

type AddableProduct = {
  id: string
  name: string
  price: number
  image?: string
  url?: string
}

/** A webshop discount code as /api/discount/check returns it. */
export type CartDiscount = {
  code: string
  percent: number
  minAmount: number | null
  validTo: string
}

const STORAGE_KEY = 'cart'
const DISCOUNT_KEY = 'cartDiscount'

function round(value: number) {
  return Math.round(value * 100) / 100
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const hydrated = ref(false)
  const discount = ref<CartDiscount | null>(null)

  /** Minimum order the code needs that the cart does not reach yet, else 0. */
  const discountMissing = computed(() => {
    const min = discount.value?.minAmount
    return min && total.value < min ? round(min - total.value) : 0
  })

  // Same rounding as the server (server/utils/discount.ts): unit prices are
  // discounted and rounded to the cent, then multiplied.
  const discountAmount = computed(() => {
    const d = discount.value
    if (!d || discountMissing.value) return 0
    const after = items.value.reduce(
      (sum, item) => sum + round(round((item.price * (100 - d.percent)) / 100) * item.quantity),
      0
    )
    return round(total.value - after)
  })

  /** Products total the buyer pays, after the discount code. */
  const payable = computed(() => round(total.value - discountAmount.value))

  function setDiscount(value: CartDiscount | null) {
    discount.value = value
    if (!import.meta.client) return
    if (value) localStorage.setItem(DISCOUNT_KEY, JSON.stringify(value))
    else localStorage.removeItem(DISCOUNT_KEY)
  }

  const count = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )
  const total = computed(() =>
    round(items.value.reduce((sum, item) => sum + item.totalPrice, 0))
  )
  const isEmpty = computed(() => items.value.length === 0)

  function persist() {
    if (import.meta.client)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
  }

  /** Loads the cart saved in the browser (called once on the client). */
  function hydrate() {
    if (!import.meta.client || hydrated.value) return
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      items.value = Array.isArray(stored)
        ? stored.filter((item: CartItem) => item?.id && item.quantity > 0)
        : []
    } catch {
      items.value = []
    }
    try {
      const saved = JSON.parse(localStorage.getItem(DISCOUNT_KEY) || 'null') as CartDiscount | null
      setDiscount(saved?.code && new Date(saved.validTo).getTime() > Date.now() ? saved : null)
    } catch {
      setDiscount(null)
    }
    hydrated.value = true
  }

  function add(product: AddableProduct, quantity = 1) {
    const existing = items.value.find(item => item.id === product.id)
    if (existing) setQuantity(existing.id, existing.quantity + quantity)
    else {
      items.value.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        quantity,
        totalPrice: round(Number(product.price) * quantity),
        image: product.image,
        url: product.url
      })
      persist()
    }
  }

  function setQuantity(id: string, quantity: number) {
    const item = items.value.find(i => i.id === id)
    if (!item) return
    if (!quantity || quantity < 1) return remove(id)
    item.quantity = Math.min(Math.floor(quantity), 99)
    item.totalPrice = round(item.price * item.quantity)
    persist()
  }

  function remove(id: string) {
    items.value = items.value.filter(item => item.id !== id)
    persist()
  }

  /** Empties the cart; a discount code goes with it. */
  function clear() {
    items.value = []
    persist()
    setDiscount(null)
  }

  return {
    items,
    hydrated,
    count,
    total,
    isEmpty,
    discount,
    discountMissing,
    discountAmount,
    payable,
    setDiscount,
    hydrate,
    add,
    setQuantity,
    remove,
    clear
  }
})
