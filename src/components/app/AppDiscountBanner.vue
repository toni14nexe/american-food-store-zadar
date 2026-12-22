<script setup lang="ts">
import type { CartDiscount } from '~/stores/cart'

// The code the owner announces on the site (backoffice → Kodovi za popust).
// Loaded in the browser so cached pages stay the same for everyone.
const { data } = useFetch<{ discount: CartDiscount | null }>('/api/discount/banner', {
  key: 'discount-banner',
  server: false,
  lazy: true
})
const cart = useCartStore()
const toast = useToast()

const discount = computed(() => {
  const d = data.value?.discount
  return d && new Date(d.validTo).getTime() > Date.now() ? d : null
})
const applied = computed(() => !!discount.value && cart.discount?.code === discount.value.code)
const until = computed(() =>
  discount.value
    ? new Date(discount.value.validTo).toLocaleDateString('hr-HR', { day: 'numeric', month: 'numeric', year: 'numeric' })
    : ''
)

function use() {
  if (!discount.value) return
  cart.setDiscount(discount.value)
  toast.add({
    title: `Kod ${discount.value.code} je dodan u košaricu`,
    description: `${discount.value.percent}% popusta primijenit će se na proizvode.`,
    icon: 'i-lucide-badge-percent',
    color: 'success'
  })
}
</script>

<template>
  <div v-if="discount" class="bg-secondary px-4 py-2 text-center text-xs text-white sm:text-sm">
    <UIcon name="i-lucide-badge-percent" class="me-1 inline size-4 align-[-3px]" />
    <strong>{{ discount.percent }}% popusta</strong> na online narudžbe uz kod
    <strong class="rounded bg-white/15 px-1.5 py-0.5 font-mono tracking-wide">{{ discount.code }}</strong>
    <span class="hidden sm:inline">
      <template v-if="discount.minAmount"> · od {{ formatPrice(discount.minAmount) }}</template>
      · vrijedi do {{ until }}
    </span>
    <button
      v-if="!applied"
      type="button"
      class="ms-2 font-semibold underline underline-offset-2 hover:no-underline"
      @click="use"
    >
      Iskoristi
    </button>
    <span v-else class="ms-2 font-semibold">
      <UIcon name="i-lucide-check" class="inline size-3.5 align-[-2px]" /> u košarici
    </span>
  </div>
</template>
