<script setup lang="ts">
import QRCode from 'qrcode'
import type { ClubCoupon } from '~/types/club'

definePageMeta({ layout: 'club', middleware: 'club' })
useSeoMeta({ title: 'Kupon · American Club' })

const route = useRoute()
const { $axios } = useNuxtApp()
const coupon = ref<ClubCoupon | null>(null)
const qr = ref('')
const cancelOpen = ref(false)
const cancelling = ref(false)

async function load() {
  const list = (await $axios.get<ClubCoupon[]>('/club/coupons')).data
  coupon.value = list.find(c => c.id === route.params.id) ?? null
  if (coupon.value)
    qr.value = await QRCode.toString(coupon.value.code, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#2b1a12', light: '#ffffff' } })
}

// Poll while the coupon is on screen, so it flips to "iskorišten" as soon as
// the cashier confirms it.
let timer: ReturnType<typeof setInterval> | undefined
onMounted(async () => {
  await load()
  timer = setInterval(() => coupon.value?.status === 'active' && load(), 5000)
})
onBeforeUnmount(() => clearInterval(timer))

const expired = computed(() => coupon.value?.status === 'active' && new Date(coupon.value.expiresAt) < new Date())

async function cancel() {
  cancelling.value = true
  try {
    await $axios.delete(`/club/coupons/${coupon.value!.id}`)
    useToast().add({ title: 'Kupon je otkazan', description: 'Bodovi su vam ponovno na raspolaganju.', color: 'success' })
    await navigateTo('/club/nagrade')
  } finally {
    cancelling.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-md">
    <UButton to="/club/racuni" icon="i-lucide-arrow-left" color="neutral" variant="link" label="Moji kuponi" class="-ms-2.5 mb-3" />

    <div v-if="!coupon" class="rounded-3xl bg-white p-10 text-center ring ring-default">
      <UIcon name="i-lucide-loader-circle" class="size-8 animate-spin text-primary" />
    </div>

    <article v-else class="overflow-hidden rounded-3xl bg-white shadow-xl ring ring-default">
      <div class="bg-brand-900 p-6 text-center text-white">
        <p class="text-xs font-bold tracking-widest text-brand-200 uppercase">American Club kupon</p>
        <h1 class="mt-1 font-serif text-2xl font-semibold">{{ coupon.title }}</h1>
        <p class="mt-1 text-sm text-brand-200">{{ formatPoints(coupon.points) }} bodova</p>
      </div>

      <div class="relative border-b-2 border-dashed border-default p-6">
        <div class="absolute top-0 -left-3 size-6 -translate-y-1/2 rounded-full bg-cream-100" />
        <div class="absolute top-0 -right-3 size-6 -translate-y-1/2 rounded-full bg-cream-100" />

        <template v-if="coupon.status === 'active' && !expired">
          <!-- eslint-disable-next-line vue/no-v-html -- SVG generated locally from the coupon code -->
          <div class="mx-auto w-full max-w-64" v-html="qr" />
          <p class="mt-4 text-center font-mono text-2xl font-bold tracking-widest text-highlighted">{{ coupon.code }}</p>
          <p class="mt-3 text-center text-sm text-muted">
            Pokažite kupon djelatnici na blagajni. Vrijedi do
            {{ new Date(coupon.expiresAt).toLocaleDateString('hr-HR') }}
          </p>
        </template>
        <div v-else class="py-8 text-center">
          <span
            class="mx-auto flex size-20 items-center justify-center rounded-full"
            :class="coupon.status === 'redeemed' ? 'bg-success/10 text-success' : 'bg-muted text-muted'"
          >
            <UIcon :name="coupon.status === 'redeemed' ? 'i-lucide-party-popper' : 'i-lucide-ticket-x'" class="size-10" />
          </span>
          <p class="mt-4 text-xl font-semibold text-highlighted">
            {{ coupon.status === 'redeemed' ? 'Kupon je iskorišten – uživajte!' : expired ? 'Kupon je istekao' : 'Kupon je otkazan' }}
          </p>
          <p v-if="coupon.redeemedAt" class="mt-1 text-sm text-muted">{{ formatISOToDatetime(coupon.redeemedAt) }}</p>
        </div>
      </div>

      <div v-if="coupon.status === 'active' && !expired" class="p-4">
        <UButton block color="neutral" variant="ghost" icon="i-lucide-x" label="Otkaži kupon i vrati bodove" @click="cancelOpen = true" />
      </div>
    </article>

    <UModal v-model:open="cancelOpen" title="Otkazati kupon?" description="Rezervirani bodovi vraćaju vam se odmah.">
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton color="neutral" variant="ghost" label="Ne" @click="cancelOpen = false" />
          <UButton color="error" label="Otkaži kupon" :loading="cancelling" @click="cancel" />
        </div>
      </template>
    </UModal>
  </div>
</template>
