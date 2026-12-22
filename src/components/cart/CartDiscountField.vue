<script setup lang="ts">
import type { CartDiscount } from '~/stores/cart'

const { $axios } = useNuxtApp()
const cart = useCartStore()
const code = ref('')
const checking = ref(false)

async function apply() {
  const value = code.value.trim().toUpperCase()
  if (!value) return
  checking.value = true
  try {
    // The server checks the code again when the order is placed.
    const { data } = await $axios.post<CartDiscount>('/discount/check', { code: value, total: cart.total })
    cart.setDiscount(data)
    code.value = ''
  } catch {
    // The reason (expired, unknown…) is shown as a toast by the axios plugin.
  } finally {
    checking.value = false
  }
}
</script>

<template>
  <div>
    <div
      v-if="cart.discount"
      class="flex items-center gap-2 rounded-xl bg-success/10 px-3 py-2 text-sm"
    >
      <UIcon name="i-lucide-badge-percent" class="size-4 shrink-0 text-success" />
      <p class="flex-1 text-toned">
        Kod <strong class="text-highlighted">{{ cart.discount.code }}</strong>
        – {{ cart.discount.percent }}% popusta
      </p>
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        size="xs"
        aria-label="Ukloni kod za popust"
        @click="cart.setDiscount(null)"
      />
    </div>
    <p v-if="cart.discount && cart.discountMissing" class="mt-1.5 text-xs text-warning">
      Kod vrijedi za narudžbe od {{ formatPrice(cart.discount.minAmount) }} – dodajte još
      {{ formatPrice(cart.discountMissing) }}.
    </p>

    <!-- Not a <form>: on the checkout page this sits inside the order form. -->
    <div v-if="!cart.discount" class="flex gap-2">
      <UInput
        v-model="code"
        placeholder="Kod za popust"
        icon="i-lucide-ticket-percent"
        autocomplete="off"
        autocapitalize="characters"
        aria-label="Kod za popust"
        class="flex-1"
        :ui="{ base: 'uppercase placeholder:normal-case' }"
        @keydown.enter.prevent="apply"
      />
      <UButton type="button" color="neutral" variant="outline" :loading="checking" :disabled="!code.trim()" @click="apply">
        Primijeni
      </UButton>
    </div>
  </div>
</template>
