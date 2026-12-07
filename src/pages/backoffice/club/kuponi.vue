<script setup lang="ts">
definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Kuponi · American Club' })

type Person = { id: string; firstname: string | null; lastname: string | null; email: string } | null
type Coupon = {
  id: string; code: string; title: string; points: number; status: string; createdAt: string; expiresAt: string
  redeemedAt: string | null; user: Person; redeemedBy: Person
}
const { $axios } = useNuxtApp()
const status = ref<'redeemed' | 'active' | 'cancelled'>('redeemed')
const page = ref(1)
const perPage = 30
const total = ref(0)
const coupons = ref<Coupon[]>([])

async function load() {
  const { data } = await $axios.get('/club/admin/coupons', { params: { status: status.value, page: page.value, perPage } })
  coupons.value = data.coupons
  total.value = data.total
}
watch(status, () => { page.value = 1; load() })
watch(page, load)
onMounted(load)
const person = (p: Person) => (p ? [p.firstname, p.lastname].filter(Boolean).join(' ') || p.email : '—')
</script>

<template>
  <UDashboardPanel id="club-coupons">
    <template #header>
      <UDashboardNavbar title="Kuponi" icon="i-lucide-ticket">
        <template #leading><UDashboardSidebarCollapse /></template>
      </UDashboardNavbar>
      <UDashboardToolbar>
        <UTabs
          v-model="status"
          :items="[{ label: 'Iskorišteni', value: 'redeemed' }, { label: 'Aktivni', value: 'active' }, { label: 'Otkazani', value: 'cancelled' }]"
          :content="false"
          variant="link"
        />
      </UDashboardToolbar>
    </template>
    <template #body>
      <div class="overflow-x-auto rounded-xl bg-white ring ring-default">
        <table class="w-full text-left text-sm">
          <thead class="bg-muted text-muted">
            <tr>
              <th class="p-3 font-medium">Nagrada</th>
              <th class="p-3 font-medium">Član</th>
              <th class="p-3 font-medium">{{ status === 'redeemed' ? 'Potvrdio/la' : status === 'active' ? 'Vrijedi do' : 'Izdan' }}</th>
              <th class="p-3 text-right font-medium">Bodovi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr v-for="c in coupons" :key="c.id">
              <td class="p-3"><p class="font-medium text-highlighted">{{ c.title }}</p><p class="font-mono text-xs text-muted">{{ c.code }}</p></td>
              <td class="p-3">
                <NuxtLink v-if="c.user" :to="`/backoffice/club/clanovi/${c.user.id}`" class="text-primary hover:underline">{{ person(c.user) }}</NuxtLink>
              </td>
              <td class="p-3">
                <template v-if="status === 'redeemed'">
                  {{ person(c.redeemedBy) }}<br />
                  <span class="text-xs text-muted">{{ c.redeemedAt ? formatISOToDatetime(c.redeemedAt) : '' }}</span>
                </template>
                <template v-else-if="status === 'active'">{{ new Date(c.expiresAt).toLocaleDateString('hr-HR') }}</template>
                <template v-else>{{ formatISOToDatetime(c.createdAt) }}</template>
              </td>
              <td class="p-3 text-right tabular-nums">{{ c.points }}</td>
            </tr>
            <tr v-if="!coupons.length"><td colspan="4" class="p-8 text-center text-muted">Nema kupona</td></tr>
          </tbody>
        </table>
      </div>
      <div v-if="total > perPage" class="mt-4 flex justify-center">
        <UPagination v-model:page="page" :total="total" :items-per-page="perPage" />
      </div>
    </template>
  </UDashboardPanel>
</template>
