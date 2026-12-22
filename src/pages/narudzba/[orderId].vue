<script setup lang="ts">
import type { Order } from '~/types/webshop'
import appConfig from '~/appConfig.json'

const route = useRoute()
const orderId = String(route.params.orderId)
const company = appConfig.companyData

const { data: order, status } = await useFetch<Order>(`/api/order/${orderId}`, {
  key: `order-${orderId}`,
  server: false
})

useSeoMeta({ title: 'Narudžba', robots: 'noindex, nofollow' })
</script>

<template>
  <UContainer class="max-w-3xl py-10 sm:py-14">
    <div v-if="status === 'pending' || status === 'idle'" class="space-y-4">
      <USkeleton class="mx-auto size-20 rounded-full" />
      <USkeleton class="mx-auto h-8 w-2/3" />
      <USkeleton class="h-72 w-full rounded-2xl" />
    </div>

    <UEmpty
      v-else-if="!order"
      icon="i-lucide-circle-x"
      title="Narudžba nije pronađena"
      :description="`Provjerite poveznicu ili nas kontaktirajte (ID: ${orderId}).`"
      :actions="[{ label: 'Kontakt', to: '/kontakt' }, { label: 'Trgovina', to: '/webshop', color: 'neutral', variant: 'outline' }]"
      class="rounded-3xl bg-white py-16 ring ring-default"
    />

    <template v-else>
      <div class="mb-8 text-center">
        <span class="mx-auto flex size-20 items-center justify-center rounded-full bg-success/10 text-success">
          <UIcon name="i-lucide-circle-check-big" class="size-10" />
        </span>
        <h1 class="mt-5 text-3xl font-semibold text-highlighted sm:text-4xl">
          Hvala na narudžbi!
        </h1>
        <p class="mt-2 text-toned">
          Narudžba <strong>#{{ order.orderNumber }}</strong> zaprimljena je
          {{ formatISOToDatetime(order.createdAt) }}. Potvrdu smo poslali na
          <strong>{{ order.buyerEmail }}</strong>.
        </p>
      </div>

      <UCard :ui="{ root: 'bg-white' }">
        <template #header>
          <h2 class="text-lg font-semibold text-highlighted">Proizvodi</h2>
        </template>
        <ul class="divide-y divide-default">
          <li v-for="item in order.list" :key="item.id" class="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
            <img
              v-if="item.image"
              :src="cldImage(item.image, 120)"
              :alt="item.name"
              class="size-14 shrink-0 rounded-lg object-contain ring ring-default"
            />
            <div class="flex-1">
              <p class="font-semibold text-highlighted">{{ item.name }}</p>
              <p class="text-sm text-muted">{{ item.quantity }} × {{ formatPrice(item.price) }}</p>
            </div>
            <p class="font-bold">{{ formatPrice(item.totalPrice) }}</p>
          </li>
        </ul>
        <template #footer>
          <div v-if="order.discountCode" class="mb-2 flex justify-between text-sm">
            <span class="text-muted">Popust (kod {{ order.discountCode }})</span>
            <span class="font-semibold text-success">−{{ formatPrice(order.discountAmount) }}</span>
          </div>
          <div class="flex justify-between text-lg">
            <span class="font-bold text-highlighted">Ukupno</span>
            <span class="font-bold text-highlighted">{{ formatPrice(order.totalPrice) }}</span>
          </div>
        </template>
      </UCard>

      <div class="mt-6 grid gap-6 sm:grid-cols-2">
        <UCard :ui="{ root: 'bg-white' }">
          <h2 class="mb-3 font-sans text-sm font-bold tracking-widest text-muted uppercase">Dostava i plaćanje</h2>
          <dl class="space-y-1 text-sm">
            <div><dt class="inline text-muted">Dostava: </dt><dd class="inline font-semibold">{{ order.shipping }}</dd></div>
            <div><dt class="inline text-muted">Plaćanje: </dt><dd class="inline font-semibold">{{ order.payment }}</dd></div>
            <div><dt class="inline text-muted">Kupac: </dt><dd class="inline font-semibold">{{ order.buyerFullname }}</dd></div>
            <div><dt class="inline text-muted">Adresa: </dt><dd class="inline">{{ order.buyerAddress }}, {{ order.buyerZipCode }} {{ order.buyerPlace }}, {{ order.buyerCountry }}</dd></div>
          </dl>
        </UCard>
        <UCard :ui="{ root: 'bg-white' }">
          <h2 class="mb-3 font-sans text-sm font-bold tracking-widest text-muted uppercase">Prodavač</h2>
          <address class="space-y-1 text-sm not-italic">
            <p class="font-semibold">{{ company.title }}</p>
            <p>{{ company.addressLine1 }}, {{ company.addressLine2 }}</p>
            <p><a :href="`tel:${company.telephone.replace(/\s/g, '')}`" class="text-primary">{{ company.telephone }}</a></p>
            <p><a :href="`mailto:${company.email}`" class="text-primary">{{ company.email }}</a></p>
          </address>
        </UCard>
      </div>

      <div class="mt-8 text-center">
        <UButton to="/webshop" size="lg" class="rounded-full" icon="i-lucide-store">
          Natrag u trgovinu
        </UButton>
      </div>
    </template>
  </UContainer>
</template>
