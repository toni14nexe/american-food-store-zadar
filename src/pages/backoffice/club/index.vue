<script setup lang="ts">
definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'American Club · Backoffice' })

type Stats = {
  memberCount: number
  newMembers: number
  pendingReceipts: number
  approvedReceipts30: number
  receiptAmount30: number
  pointsIssued30: number
  pointsRedeemed30: number
  couponsRedeemed30: number
  activeCoupons: number
  outstandingPoints: number
  topRewards: { title: string; count: number }[]
  recentReceipts: { id: string; amount: string | null; createdAt: string; member: string }[]
  daily: { day: string; count: number; amount: number }[]
}

const { $axios } = useNuxtApp()
const stats = ref<Stats | null>(null)
onMounted(async () => {
  stats.value = (await $axios.get<Stats>('/club/admin/stats')).data
})

const tiles = computed(() => {
  const s = stats.value
  if (!s) return []
  return [
    { label: 'Članova', value: formatPoints(s.memberCount), note: `+${s.newMembers} ovaj mjesec`, icon: 'i-lucide-users' },
    { label: 'Iznos potvrđenih računa', value: formatPrice(s.receiptAmount30), note: `${s.approvedReceipts30} računa, 30 dana`, icon: 'i-lucide-receipt-text' },
    { label: 'Dodijeljeno bodova', value: formatPoints(s.pointsIssued30), note: 'zadnjih 30 dana', icon: 'i-lucide-trending-up' },
    { label: 'Iskorištenih nagrada', value: formatPoints(s.couponsRedeemed30), note: `${formatPoints(s.pointsRedeemed30)} bodova, 30 dana`, icon: 'i-lucide-gift' },
    { label: 'Aktivnih kupona', value: formatPoints(s.activeCoupons), note: 'čekaju na blagajni', icon: 'i-lucide-ticket' },
    { label: 'Neiskorišteni bodovi', value: formatPoints(s.outstandingPoints), note: 'kod svih članova', icon: 'i-lucide-coins' }
  ]
})

// Last 30 days of approved receipts, one bar per day (missing days = 0).
const days = computed(() => {
  const byDay = new Map((stats.value?.daily ?? []).map(d => [d.day.slice(0, 10), d]))
  return Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.now() - (29 - i) * 86_400_000)
    const key = date.toISOString().slice(0, 10)
    const hit = byDay.get(key)
    return { key, label: date.toLocaleDateString('hr-HR', { day: 'numeric', month: 'numeric' }), count: hit?.count ?? 0, amount: hit?.amount ?? 0 }
  })
})
const maxCount = computed(() => Math.max(1, ...days.value.map(d => d.count)))
const hovered = ref<number | null>(null)
const showTable = ref(false)
</script>

<template>
  <UDashboardPanel id="club-overview">
    <template #header>
      <UDashboardNavbar title="American Club" icon="i-lucide-chart-line">
        <template #leading><UDashboardSidebarCollapse /></template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div v-if="!stats" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <USkeleton v-for="n in 6" :key="n" class="h-28 rounded-2xl" />
      </div>

      <template v-else>
        <UAlert
          v-if="stats.pendingReceipts"
          color="secondary"
          variant="subtle"
          icon="i-lucide-scan-text"
          :title="`${stats.pendingReceipts} ${stats.pendingReceipts === 1 ? 'račun čeka' : 'računa čeka'} provjeru`"
          :actions="[{ label: 'Pregledaj račune', to: '/backoffice/club/racuni', color: 'secondary' }]"
        />

        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div v-for="tile in tiles" :key="tile.label" class="rounded-2xl bg-white p-5 ring ring-default">
            <div class="flex items-center gap-2 text-sm text-muted">
              <UIcon :name="tile.icon" class="size-4" />
              {{ tile.label }}
            </div>
            <p class="mt-2 text-3xl font-semibold text-highlighted tabular-nums">{{ tile.value }}</p>
            <p class="mt-1 text-xs text-muted">{{ tile.note }}</p>
          </div>
        </div>

        <div class="grid gap-4 xl:grid-cols-[2fr_1fr]">
          <section class="rounded-2xl bg-white p-5 ring ring-default">
            <div class="flex items-start justify-between gap-4">
              <div>
                <h2 class="font-sans text-base font-semibold text-highlighted">Potvrđeni računi po danu</h2>
                <p class="text-sm text-muted">Zadnjih 30 dana, prema datumu kupnje</p>
              </div>
              <UButton size="xs" color="neutral" variant="ghost" :icon="showTable ? 'i-lucide-chart-column' : 'i-lucide-table'" :label="showTable ? 'Graf' : 'Tablica'" @click="showTable = !showTable" />
            </div>

            <div v-if="!showTable" class="relative mt-5">
              <!-- Tooltip -->
              <div
                v-if="hovered !== null"
                class="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-inverted px-3 py-2 text-xs whitespace-nowrap text-inverted shadow-lg"
                :style="{ left: `${((hovered + 0.5) / days.length) * 100}%` }"
              >
                <p class="font-semibold">{{ days[hovered]!.label }}</p>
                <p>{{ days[hovered]!.count }} računa · {{ formatPrice(days[hovered]!.amount) }}</p>
              </div>
              <div class="flex h-40 items-end gap-0.5 border-b border-default" role="img" :aria-label="`Potvrđeni računi po danu, najviše ${maxCount} u danu`">
                <div
                  v-for="(day, i) in days"
                  :key="day.key"
                  class="flex h-full flex-1 cursor-default items-end"
                  @mouseenter="hovered = i"
                  @mouseleave="hovered = null"
                >
                  <div
                    class="w-full rounded-t bg-brand-700 transition-opacity"
                    :class="{ 'opacity-60': hovered !== null && hovered !== i }"
                    :style="{ height: day.count ? `${Math.max(4, (day.count / maxCount) * 100)}%` : '0' }"
                  />
                </div>
              </div>
              <div class="mt-1.5 flex justify-between text-xs text-muted">
                <span>{{ days[0]!.label }}</span><span>{{ days[14]!.label }}</span><span>danas</span>
              </div>
            </div>

            <div v-else class="mt-4 max-h-56 overflow-y-auto">
              <table class="w-full text-sm">
                <thead class="text-left text-muted"><tr><th class="py-1">Dan</th><th>Računa</th><th class="text-right">Iznos</th></tr></thead>
                <tbody>
                  <tr v-for="day in [...days].reverse()" :key="day.key" class="border-t border-default">
                    <td class="py-1">{{ day.label }}</td><td>{{ day.count }}</td><td class="text-right">{{ formatPrice(day.amount) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section class="rounded-2xl bg-white p-5 ring ring-default">
            <h2 class="font-sans text-base font-semibold text-highlighted">Najpopularnije nagrade</h2>
            <p v-if="!stats.topRewards.length" class="mt-3 text-sm text-muted">Još nijedna nagrada nije iskorištena.</p>
            <ol v-else class="mt-3 space-y-3">
              <li v-for="(reward, i) in stats.topRewards" :key="reward.title" class="flex items-center gap-3 text-sm">
                <span class="flex size-6 items-center justify-center rounded-full bg-muted text-xs font-semibold">{{ i + 1 }}</span>
                <span class="flex-1 truncate">{{ reward.title }}</span>
                <span class="font-semibold tabular-nums">{{ reward.count }}×</span>
              </li>
            </ol>
          </section>
        </div>
      </template>
    </template>
  </UDashboardPanel>
</template>
