<script setup lang="ts">
import type { Balance } from '~/types/club'

definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Član · American Club' })

type Person = { firstname: string | null; lastname: string | null; email: string } | null
type Detail = {
  user: {
    id: string; email: string; firstname: string | null; lastname: string | null; mobile: string | null; role: string
    verified: boolean; birthday: string | null; marketingConsent: boolean; createdAt: string; lastLogin: string | null
  }
  balance: Balance
  history: { id: string; type: string; points: number; description: string; createdAt: string; expiresAt: string | null; createdBy: Person }[]
  receipts: { id: string; image: string; amount: string | null; status: string; points: number | null; createdAt: string }[]
  coupons: { id: string; code: string; title: string; points: number; status: string; createdAt: string; redeemedAt: string | null; redeemedBy: Person }[]
}

const route = useRoute()
const { $axios } = useNuxtApp()
const toast = useToast()
const detail = ref<Detail | null>(null)
const tab = ref('history')
const person = (p: Person) => (p ? [p.firstname, p.lastname].filter(Boolean).join(' ') || p.email : '')

async function load() {
  detail.value = (await $axios.get<Detail>(`/club/admin/members/${route.params.id}`)).data
}
onMounted(load)

// Manual points
const adjust = reactive({ sign: 1 as 1 | -1, points: undefined as number | undefined, description: '' })
const adjusting = ref(false)
async function submitAdjust() {
  if (!adjust.points || !adjust.description.trim()) return
  adjusting.value = true
  try {
    await $axios.post(`/club/admin/members/${route.params.id}/points`, { points: adjust.sign * adjust.points, description: adjust.description.trim() })
    toast.add({ title: adjust.sign > 0 ? `Dodano ${adjust.points} bodova` : `Oduzeto ${adjust.points} bodova`, color: 'success' })
    Object.assign(adjust, { points: undefined, description: '' })
    await load()
  } finally {
    adjusting.value = false
  }
}

async function setRole(role: 'user' | 'staff') {
  await $axios.put(`/club/admin/members/${route.params.id}`, { role })
  toast.add({ title: role === 'staff' ? 'Korisnik je sada djelatnik (pristup blagajni)' : 'Korisnik je sada član', color: 'success' })
  await load()
}

const fmt = (d: string) => new Date(d).toLocaleDateString('hr-HR')
const couponLabel: Record<string, string> = { active: 'Aktivan', redeemed: 'Iskorišten', cancelled: 'Otkazan' }
const receiptLabel: Record<string, string> = { pending: 'Na čekanju', approved: 'Odobren', rejected: 'Odbijen' }
</script>

<template>
  <UDashboardPanel id="club-member">
    <template #header>
      <UDashboardNavbar :title="detail ? person(detail.user) : 'Član'">
        <template #leading>
          <UButton to="/backoffice/club/clanovi" icon="i-lucide-arrow-left" color="neutral" variant="ghost" aria-label="Natrag" />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div v-if="!detail" class="space-y-4"><USkeleton class="h-32 rounded-xl" /><USkeleton class="h-64 rounded-xl" /></div>

      <div v-else class="grid gap-6 xl:grid-cols-[22rem_1fr]">
        <div class="space-y-4">
          <div class="rounded-xl bg-white p-5 ring ring-default">
            <p class="text-sm text-muted">Raspoloživo</p>
            <p class="text-4xl font-semibold text-highlighted tabular-nums">{{ formatPoints(detail.balance.spendable) }}</p>
            <p class="mt-1 text-xs text-muted">
              Ukupno {{ formatPoints(detail.balance.total) }}
              <template v-if="detail.balance.reserved"> · rezervirano {{ formatPoints(detail.balance.reserved) }}</template>
              <template v-if="detail.balance.expiringSoon"> · ističe uskoro {{ formatPoints(detail.balance.expiringSoon) }}</template>
            </p>
            <dl class="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              <dt class="text-muted">Email</dt><dd class="truncate">{{ detail.user.email }}</dd>
              <dt class="text-muted">Mobitel</dt><dd>{{ detail.user.mobile || '—' }}</dd>
              <dt class="text-muted">Rođendan</dt><dd>{{ detail.user.birthday ? fmt(detail.user.birthday) : '—' }}</dd>
              <dt class="text-muted">Učlanjen</dt><dd>{{ fmt(detail.user.createdAt) }}</dd>
              <dt class="text-muted">Obavijesti</dt><dd>{{ detail.user.marketingConsent ? 'Da' : 'Ne' }}</dd>
            </dl>
          </div>

          <form class="space-y-3 rounded-xl bg-white p-5 ring ring-default" @submit.prevent="submitAdjust">
            <h2 class="font-sans font-semibold text-highlighted">Ručna promjena bodova</h2>
            <div class="flex gap-2">
              <UFieldGroup>
                <UButton :variant="adjust.sign > 0 ? 'solid' : 'outline'" color="neutral" icon="i-lucide-plus" aria-label="Dodaj" @click="adjust.sign = 1" />
                <UButton :variant="adjust.sign < 0 ? 'solid' : 'outline'" color="neutral" icon="i-lucide-minus" aria-label="Oduzmi" @click="adjust.sign = -1" />
              </UFieldGroup>
              <UInputNumber v-model="adjust.points" :min="1" placeholder="Bodovi" class="flex-1" />
            </div>
            <UInput v-model="adjust.description" placeholder="Razlog (član ga vidi u povijesti)" class="w-full" />
            <UButton type="submit" block :loading="adjusting" :disabled="!adjust.points || !adjust.description.trim()" :label="adjust.sign > 0 ? 'Dodaj bodove' : 'Oduzmi bodove'" />
          </form>

          <div v-if="detail.user.role !== 'admin'" class="rounded-xl bg-white p-5 ring ring-default">
            <h2 class="font-sans font-semibold text-highlighted">Uloga</h2>
            <p class="mt-1 text-sm text-muted">Djelatnik se prijavljuje na /backoffice i vidi samo blagajnu za potvrdu kupona.</p>
            <UButton
              v-if="detail.user.role === 'user'"
              class="mt-3" color="neutral" variant="outline" icon="i-lucide-badge-check" label="Postavi kao djelatnika"
              @click="setRole('staff')"
            />
            <UButton v-else class="mt-3" color="neutral" variant="outline" icon="i-lucide-user" label="Vrati u običnog člana" @click="setRole('user')" />
          </div>
        </div>

        <div class="min-w-0">
          <UTabs
            v-model="tab"
            :items="[
              { label: `Bodovi (${detail.history.length})`, value: 'history' },
              { label: `Računi (${detail.receipts.length})`, value: 'receipts' },
              { label: `Kuponi (${detail.coupons.length})`, value: 'coupons' }
            ]"
            :content="false"
            class="mb-4"
          />
          <ul v-if="tab === 'history'" class="divide-y divide-default rounded-xl bg-white ring ring-default">
            <li v-for="entry in detail.history" :key="entry.id" class="flex items-center gap-3 p-3 text-sm">
              <div class="min-w-0 flex-1">
                <p class="text-highlighted">{{ entry.description }}</p>
                <p class="text-xs text-muted">
                  {{ formatISOToDatetime(entry.createdAt) }}
                  <template v-if="entry.createdBy"> · {{ person(entry.createdBy) }}</template>
                  <template v-if="entry.expiresAt && entry.points > 0"> · ističe {{ fmt(entry.expiresAt) }}</template>
                </p>
              </div>
              <span class="font-semibold tabular-nums" :class="entry.points > 0 ? 'text-success' : 'text-toned'">{{ entry.points > 0 ? '+' : '' }}{{ entry.points }}</span>
            </li>
          </ul>
          <div v-else-if="tab === 'receipts'" class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <a v-for="r in detail.receipts" :key="r.id" :href="r.image" target="_blank" rel="noopener" class="overflow-hidden rounded-xl bg-white text-sm ring ring-default">
              <img :src="cldImage(r.image, 300)" alt="" class="aspect-[3/4] w-full object-cover" loading="lazy" />
              <div class="p-2">
                <p class="font-medium">{{ r.amount ? formatPrice(Number(r.amount)) : '—' }} <span v-if="r.points" class="text-success">+{{ r.points }}</span></p>
                <p class="text-xs text-muted">{{ receiptLabel[r.status] }} · {{ fmt(r.createdAt) }}</p>
              </div>
            </a>
          </div>
          <ul v-else class="divide-y divide-default rounded-xl bg-white ring ring-default">
            <li v-for="c in detail.coupons" :key="c.id" class="flex items-center gap-3 p-3 text-sm">
              <div class="min-w-0 flex-1">
                <p class="text-highlighted">{{ c.title }} <span class="font-mono text-xs text-muted">{{ c.code }}</span></p>
                <p class="text-xs text-muted">
                  {{ couponLabel[c.status] }} · {{ fmt(c.createdAt) }}
                  <template v-if="c.redeemedAt"> · potvrdio/la {{ person(c.redeemedBy) }} {{ formatISOToDatetime(c.redeemedAt) }}</template>
                </p>
              </div>
              <span class="tabular-nums text-toned">{{ c.points }}</span>
            </li>
          </ul>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
