<script setup lang="ts">
import type { ClubCoupon, ClubReceipt, PointEntry } from '~/types/club'

definePageMeta({ layout: 'club', middleware: 'club' })
useSeoMeta({ title: 'Računi i povijest · American Club' })

const { $axios } = useNuxtApp()
const route = useRoute()
const tab = ref(String(route.query.tab || 'receipts'))
const receipts = ref<ClubReceipt[] | null>(null)
const coupons = ref<ClubCoupon[] | null>(null)
const history = ref<PointEntry[] | null>(null)

onMounted(async () => {
  const [r, c, h] = await Promise.all([
    $axios.get<ClubReceipt[]>('/club/receipts'),
    $axios.get<ClubCoupon[]>('/club/coupons'),
    $axios.get<PointEntry[]>('/club/history')
  ])
  receipts.value = r.data
  coupons.value = c.data
  history.value = h.data
})

const receiptStatus = {
  pending: { label: 'Na provjeri', color: 'info', icon: 'i-lucide-clock' },
  approved: { label: 'Potvrđen', color: 'success', icon: 'i-lucide-check' },
  rejected: { label: 'Odbijen', color: 'error', icon: 'i-lucide-x' }
} as const

const couponStatus = (c: ClubCoupon) =>
  c.status === 'redeemed'
    ? { label: 'Iskorišten', color: 'success' as const }
    : c.status === 'cancelled'
      ? { label: 'Otkazan', color: 'neutral' as const }
      : new Date(c.expiresAt) < new Date()
        ? { label: 'Istekao', color: 'neutral' as const }
        : { label: 'Aktivan', color: 'primary' as const }

const entryIcon: Record<string, string> = {
  signup: 'i-lucide-party-popper',
  receipt: 'i-lucide-receipt-text',
  order: 'i-lucide-shopping-bag',
  birthday: 'i-lucide-cake',
  manual: 'i-lucide-hand-heart',
  redeem: 'i-lucide-gift',
  expire: 'i-lucide-hourglass'
}

const formatDate = (d: string) => new Date(d).toLocaleDateString('hr-HR', { day: 'numeric', month: 'long', year: 'numeric' })
</script>

<template>
  <div class="space-y-6">
    <h1 class="font-serif text-3xl font-semibold text-highlighted">Računi i povijest</h1>

    <UTabs
      v-model="tab"
      :items="[
        { label: 'Računi', value: 'receipts', icon: 'i-lucide-receipt-text' },
        { label: 'Kuponi', value: 'coupons', icon: 'i-lucide-ticket' },
        { label: 'Bodovi', value: 'history', icon: 'i-lucide-list' }
      ]"
      :content="false"
      class="w-full"
    />

    <div v-if="!receipts" class="space-y-3">
      <USkeleton v-for="n in 4" :key="n" class="h-20 rounded-2xl" />
    </div>

    <!-- Receipts -->
    <template v-else-if="tab === 'receipts'">
      <UEmpty
        v-if="!receipts.length"
        icon="i-lucide-receipt-text"
        title="Još niste predali nijedan račun"
        :actions="[{ label: 'Uslikaj račun', to: '/club/uslikaj', icon: 'i-lucide-camera' }]"
      />
      <ul v-else class="space-y-3">
        <li v-for="receipt in receipts" :key="receipt.id" class="flex items-center gap-4 rounded-2xl bg-white p-3 ring ring-default">
          <a :href="receipt.image" target="_blank" rel="noopener" class="shrink-0">
            <img :src="cldImage(receipt.image, 120)" alt="Račun" class="size-16 rounded-xl object-cover ring ring-default" />
          </a>
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-highlighted">{{ receipt.amount ? formatPrice(Number(receipt.amount)) : '—' }}</p>
            <p class="text-sm text-muted">{{ receipt.purchasedAt ? formatISOToDatetime(receipt.purchasedAt) : formatISOToDatetime(receipt.createdAt) }}</p>
            <p v-if="receipt.status === 'rejected' && receipt.note" class="mt-1 text-sm text-error">{{ receipt.note }}</p>
          </div>
          <div class="text-right">
            <UBadge :color="receiptStatus[receipt.status].color" variant="subtle" :icon="receiptStatus[receipt.status].icon" :label="receiptStatus[receipt.status].label" />
            <p v-if="receipt.points" class="mt-1 font-semibold text-success">+{{ formatPoints(receipt.points) }}</p>
          </div>
        </li>
      </ul>
    </template>

    <!-- Coupons -->
    <template v-else-if="tab === 'coupons'">
      <UEmpty v-if="!coupons?.length" icon="i-lucide-ticket" title="Još nemate kupona" :actions="[{ label: 'Nagrade', to: '/club/nagrade', icon: 'i-lucide-gift' }]" />
      <ul v-else class="space-y-3">
        <li v-for="coupon in coupons" :key="coupon.id">
          <NuxtLink :to="`/club/kuponi/${coupon.id}`" class="flex items-center gap-4 rounded-2xl bg-white p-4 ring ring-default">
            <span class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted">
              <UIcon name="i-lucide-ticket" class="size-6 text-primary" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate font-semibold text-highlighted">{{ coupon.title }}</p>
              <p class="text-sm text-muted">{{ formatPoints(coupon.points) }} bodova · {{ formatDate(coupon.createdAt) }}</p>
            </div>
            <UBadge :color="couponStatus(coupon).color" variant="subtle" :label="couponStatus(coupon).label" />
          </NuxtLink>
        </li>
      </ul>
    </template>

    <!-- Points history -->
    <template v-else>
      <ul class="divide-y divide-default overflow-hidden rounded-2xl bg-white ring ring-default">
        <li v-for="entry in history" :key="entry.id" class="flex items-center gap-4 p-4">
          <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
            <UIcon :name="entryIcon[entry.type] ?? 'i-lucide-circle'" class="size-5 text-toned" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="font-medium text-highlighted">{{ entry.description }}</p>
            <p class="text-xs text-muted">
              {{ formatDate(entry.createdAt) }}
              <template v-if="entry.points > 0 && entry.expiresAt && entry.remaining"> · vrijedi do {{ formatDate(entry.expiresAt) }}</template>
            </p>
          </div>
          <span class="shrink-0 font-semibold tabular-nums" :class="entry.points > 0 ? 'text-success' : 'text-toned'">
            {{ entry.points > 0 ? '+' : '' }}{{ formatPoints(entry.points) }}
          </span>
        </li>
      </ul>
    </template>
  </div>
</template>
