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

const STORAGE_KEY = 'cart'

function round(value: number) {
  return Math.round(value * 100) / 100
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const hydrated = ref(false)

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

  function clear() {
    items.value = []
    persist()
  }

  return {
    items,
    hydrated,
    count,
    total,
    isEmpty,
    hydrate,
    add,
    setQuantity,
    remove,
    clear
  }
})
