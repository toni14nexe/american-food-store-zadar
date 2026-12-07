<script setup lang="ts">
import type { Product } from '~/types/webshop'

withDefaults(
  defineProps<{
    products: Product[]
    loading?: boolean
    skeletonCount?: number
    emptyTitle?: string
    emptyDescription?: string
    /** Three columns on desktop, for layouts with a sidebar. */
    narrow?: boolean
  }>(),
  {
    loading: false,
    skeletonCount: 8,
    emptyTitle: 'Nema proizvoda',
    emptyDescription: 'Ovdje trenutno nema dostupnih proizvoda.',
    narrow: false
  }
)
</script>

<template>
  <div
    v-if="loading"
    class="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3"
    :class="narrow ? 'lg:grid-cols-3' : 'lg:grid-cols-4'"
    aria-busy="true"
  >
    <div v-for="n in skeletonCount" :key="n" class="overflow-hidden rounded-2xl ring ring-default">
      <USkeleton class="aspect-square rounded-none" />
      <div class="space-y-2 p-4">
        <USkeleton class="h-3 w-1/3" />
        <USkeleton class="h-4 w-4/5" />
        <USkeleton class="h-6 w-1/3" />
      </div>
    </div>
  </div>

  <UEmpty
    v-else-if="!products.length"
    icon="i-lucide-package-search"
    :title="emptyTitle"
    :description="emptyDescription"
    variant="naked"
    class="py-16"
    :actions="[{ label: 'Pogledaj sve proizvode', to: '/webshop', icon: 'i-lucide-store' }]"
  />

  <div v-else class="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3"
    :class="narrow ? 'lg:grid-cols-3' : 'lg:grid-cols-4'">
    <ShopProductCard
      v-for="(product, index) in products"
      :key="product.id"
      :product="product"
      :eager="index < 4"
    />
  </div>
</template>
