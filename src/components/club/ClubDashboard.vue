<script setup lang="ts">
import type { ClubCoupon, Promotion, Reward } from '~/types/club'

useSeoMeta({ title: 'American Club' })
const { me } = useClub()

const { data: rewards } = useFetch<Reward[]>('/api/club/rewards', { key: 'club-rewards', lazy: true })
const { data: promotions } = useFetch<Promotion[]>('/api/club/promotions', { key: 'club-promotions', lazy: true })
const { $axios } = useNuxtApp()
const coupons = ref<ClubCoupon[]>([])
onMounted(async () => {
  coupons.value = (await $axios.get<ClubCoupon[]>('/club/coupons')).data
})
const activeCoupons = computed(() =>
  coupons.value.filter(c => c.status === 'active' && new Date(c.expiresAt) > new Date())
)
const selected = ref<Reward | null>(null)
</script>

<template>
  <div class="space-y-8">
    <div>
      <p class="text-muted">Bok{{ me?.profile.firstname ? `, ${me.profile.firstname}` : '' }} 👋</p>
      <h1 class="font-serif text-3xl font-semibold text-highlighted">Dobrodošli u American Club</h1>
    </div>

    <ClubPointsCard :me="me" />

    <div class="grid gap-3 sm:grid-cols-2">
      <NuxtLink
        to="/club/uslikaj"
        class="flex items-center gap-4 rounded-2xl bg-white p-5 ring ring-default transition hover:ring-primary"
      >
        <span class="flex size-12 items-center justify-center rounded-xl bg-primary text-inverted">
          <UIcon name="i-lucide-camera" class="size-6" />
        </span>
        <span>
          <span class="block font-semibold text-highlighted">Uslikaj račun</span>
          <span class="block text-sm text-muted">1 € = {{ me?.settings.pointsPerEuro ?? 10 }} bodova</span>
        </span>
        <UIcon name="i-lucide-chevron-right" class="ms-auto size-5 text-muted" />
      </NuxtLink>
      <NuxtLink
        to="/club/nagrade"
        class="flex items-center gap-4 rounded-2xl bg-white p-5 ring ring-default transition hover:ring-primary"
      >
        <span class="flex size-12 items-center justify-center rounded-xl bg-americana-700 text-white">
          <UIcon name="i-lucide-gift" class="size-6" />
        </span>
        <span>
          <span class="block font-semibold text-highlighted">Nagrade</span>
          <span class="block text-sm text-muted">
            {{ me?.affordableRewards ? `${me.affordableRewards} vam je dostupno` : 'Pogledajte katalog' }}
          </span>
        </span>
        <UIcon name="i-lucide-chevron-right" class="ms-auto size-5 text-muted" />
      </NuxtLink>
    </div>

    <UAlert
      v-if="me?.pendingReceipts"
      icon="i-lucide-clock"
      color="info"
      variant="subtle"
      :title="`${me.pendingReceipts} ${me.pendingReceipts === 1 ? 'račun čeka' : 'računa čeka'} potvrdu`"
      description="Bodove dodajemo čim provjerimo račun, obično isti dan."
    />

    <section v-if="activeCoupons.length">
      <h2 class="mb-3 text-xl font-semibold text-highlighted">Vaši aktivni kuponi</h2>
      <div class="grid gap-3 sm:grid-cols-2">
        <NuxtLink
          v-for="coupon in activeCoupons"
          :key="coupon.id"
          :to="`/club/kuponi/${coupon.id}`"
          class="flex items-center gap-4 rounded-2xl border-2 border-dashed border-primary/40 bg-white p-4"
        >
          <UIcon name="i-lucide-qr-code" class="size-10 text-primary" />
          <span class="min-w-0">
            <span class="block truncate font-semibold text-highlighted">{{ coupon.title }}</span>
            <span class="block text-sm text-muted">Pokažite na blagajni</span>
          </span>
          <UIcon name="i-lucide-chevron-right" class="ms-auto size-5 text-muted" />
        </NuxtLink>
      </div>
    </section>

    <section v-if="promotions?.length">
      <h2 class="mb-3 text-xl font-semibold text-highlighted">Akcije</h2>
      <div class="grid gap-3 md:grid-cols-2">
        <ClubPromotionCard v-for="promotion in promotions" :key="promotion.id" :promotion="promotion" />
      </div>
    </section>

    <section>
      <div class="mb-3 flex items-end justify-between">
        <h2 class="text-xl font-semibold text-highlighted">Nagrade</h2>
        <UButton to="/club/nagrade" variant="link" trailing-icon="i-lucide-arrow-right" label="Sve nagrade" />
      </div>
      <div class="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
        <div v-for="reward in rewards?.slice(0, 8)" :key="reward.id" class="w-56 shrink-0 snap-start">
          <ClubRewardCard :reward="reward" :spendable="me?.balance.spendable ?? null" compact @redeem="selected = $event" />
        </div>
      </div>
    </section>

    <ClubRedeemModal v-model:reward="selected" />
  </div>
</template>
