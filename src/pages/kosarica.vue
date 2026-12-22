<script setup lang="ts">
import type { StepperItem } from '@nuxt/ui'

useSeoMeta({
  title: 'Košarica',
  description: 'Pregled košarice i dovršetak narudžbe u webshopu American Food Store Zadar.',
  robots: 'noindex, nofollow'
})

const cart = useCartStore()
const step = ref(0)

const steps: StepperItem[] = [
  { title: 'Košarica', icon: 'i-lucide-shopping-bag' },
  { title: 'Podaci i plaćanje', icon: 'i-lucide-clipboard-list' },
  { title: 'Potvrda', icon: 'i-lucide-check' }
]

function goTo(value: number) {
  step.value = value
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <UContainer class="max-w-6xl py-10 sm:py-14">
    <h1 class="mb-8 text-3xl font-semibold text-highlighted sm:text-4xl">
      {{ step === 0 ? 'Vaša košarica' : 'Dovršite narudžbu' }}
    </h1>

    <ClientOnly>
      <template #fallback>
        <USkeleton class="h-64 w-full rounded-2xl" />
      </template>

      <UEmpty
        v-if="cart.isEmpty"
        icon="i-lucide-shopping-bag"
        title="Košarica je prazna"
        description="Dodajte svoje omiljene američke proizvode i vratite se ovdje."
        :actions="[{ label: 'Kreni u kupnju', to: '/webshop', icon: 'i-lucide-store', size: 'lg' }]"
        class="rounded-3xl bg-white py-16 ring ring-default"
      />

      <template v-else>
        <UStepper
          :model-value="step"
          :items="steps"
          disabled
          class="mb-10"
          :ui="{ title: 'text-sm', description: 'hidden' }"
        />

        <div v-if="step === 0" class="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
          <UCard>
            <CartItems />
            <template #footer>
              <div class="flex justify-between">
                <UButton to="/webshop" color="neutral" variant="ghost" icon="i-lucide-arrow-left">
                  Nastavi kupovati
                </UButton>
                <UButton color="error" variant="ghost" icon="i-lucide-trash-2" @click="cart.clear()">
                  Isprazni
                </UButton>
              </div>
            </template>
          </UCard>

          <UCard class="lg:sticky lg:top-24" :ui="{ root: 'bg-white' }">
            <dl class="space-y-2">
              <div class="flex justify-between text-sm">
                <dt class="text-muted">Broj artikala</dt>
                <dd class="font-semibold">{{ cart.count }}</dd>
              </div>
              <div v-if="cart.discountAmount" class="flex justify-between text-sm">
                <dt class="text-muted">Popust ({{ cart.discount?.code }})</dt>
                <dd class="font-semibold text-success">−{{ formatPrice(cart.discountAmount) }}</dd>
              </div>
              <div class="flex justify-between border-t border-default pt-3">
                <dt class="font-bold text-highlighted">Međuzbroj</dt>
                <dd class="text-xl font-bold text-highlighted">{{ formatPrice(cart.payable) }}</dd>
              </div>
            </dl>
            <CartDiscountField class="mt-4" />
            <div class="mt-4 rounded-xl bg-muted/60 p-3 text-sm">
              <p v-if="cart.payable >= FREE_SHIPPING_FROM" class="flex items-center gap-2 font-semibold text-success">
                <UIcon name="i-lucide-party-popper" class="size-4 shrink-0" />
                Ostvarili ste besplatnu dostavu!
              </p>
              <template v-else>
                <p class="text-toned">
                  Još <strong class="text-highlighted">{{ formatPrice(FREE_SHIPPING_FROM - cart.payable) }}</strong>
                  do besplatne dostave diljem Hrvatske.
                </p>
                <UProgress :model-value="cart.payable" :max="FREE_SHIPPING_FROM" size="sm" class="mt-2" />
              </template>
            </div>
            <p class="mt-3 text-xs text-muted">
              Osobno preuzimanje i dostava u krugu 10 km od Zadra uvijek su besplatni.
            </p>
            <UButton
              size="xl"
              block
              class="mt-5 rounded-full"
              trailing-icon="i-lucide-arrow-right"
              @click="goTo(1)"
            >
              Nastavi na naplatu
            </UButton>
          </UCard>
        </div>

        <CartCheckoutForm v-else @back="goTo(0)" />
      </template>
    </ClientOnly>
  </UContainer>
</template>
