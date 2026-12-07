import { defineStore } from 'pinia'
import type { ProductCategory } from '~/types/webshop'

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref<ProductCategory[]>([])
  const loaded = ref(false)

  /** Fetches the root categories once per request / session (SSR friendly). */
  async function load() {
    if (loaded.value) return
    try {
      categories.value = await $fetch<ProductCategory[]>('/api/categories')
      loaded.value = true
    } catch (error) {
      console.error('API Error:', error)
    }
  }

  return { categories, loaded, load }
})
