<script setup lang="ts">
import type { Product } from '~/types/webshop'

const props = withDefaults(
  defineProps<{
    product: Pick<Product, 'price' | 'discountPrice' | 'anchorPrice'>
    size?: 'sm' | 'lg'
  }>(),
  { size: 'sm' }
)

const hasDiscount = computed(() => !!props.product.discountPrice)
</script>

<template>
  <div>
    <div class="flex flex-wrap items-baseline gap-x-2">
      <span
        class="font-bold"
        :class="[
          size === 'lg' ? 'text-3xl' : 'text-lg',
          hasDiscount ? 'text-secondary' : 'text-highlighted'
        ]"
      >
        {{ formatPrice(finalPrice(product)) }}
      </span>
      <span
        v-if="hasDiscount"
        class="text-muted line-through"
        :class="size === 'lg' ? 'text-lg' : 'text-sm'"
      >
        {{ formatPrice(product.price) }}
      </span>
    </div>
    <p
      v-if="product.anchorPrice"
      class="text-dimmed"
      :class="size === 'lg' ? 'mt-1 text-sm' : 'text-[11px]'"
    >
      Sidrena cijena: {{ formatPrice(product.anchorPrice) }}
    </p>
  </div>
</template>
