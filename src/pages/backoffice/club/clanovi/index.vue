<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'

definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Članovi · American Club' })

type Member = {
  id: string; email: string; firstname: string | null; lastname: string | null; mobile: string | null
  role: string; verified: boolean; createdAt: string; lastLogin: string | null; marketingConsent: boolean; points: number
}
const { $axios } = useNuxtApp()
const search = ref('')
const role = ref<'all' | 'user' | 'staff'>('all')
const page = ref(1)
const perPage = 25
const total = ref(0)
const members = ref<Member[]>([])
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    const { data } = await $axios.get('/club/admin/members', {
      params: { search: search.value || undefined, role: role.value === 'all' ? undefined : role.value, page: page.value, perPage }
    })
    members.value = data.members
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const debouncedLoad = useDebounceFn(() => { page.value = 1; load() }, 300)
watch(search, debouncedLoad)
watch(role, () => { page.value = 1; load() })
watch(page, load)
onMounted(load)

const name = (m: Member) => [m.firstname, m.lastname].filter(Boolean).join(' ') || '—'
const roleLabel: Record<string, string> = { user: 'Član', staff: 'Djelatnik', admin: 'Admin' }
</script>

<template>
  <UDashboardPanel id="club-members">
    <template #header>
      <UDashboardNavbar title="Članovi" icon="i-lucide-users">
        <template #leading><UDashboardSidebarCollapse /></template>
        <template #right><UBadge color="neutral" variant="subtle" :label="`${total}`" /></template>
      </UDashboardNavbar>
      <UDashboardToolbar>
        <UInput v-model="search" icon="i-lucide-search" placeholder="Ime, email ili mobitel" class="w-full max-w-xs" />
        <UTabs
          v-model="role"
          :items="[{ label: 'Svi', value: 'all' }, { label: 'Članovi', value: 'user' }, { label: 'Djelatnici', value: 'staff' }]"
          :content="false"
          size="xs"
        />
      </UDashboardToolbar>
    </template>

    <template #body>
      <div class="overflow-x-auto rounded-xl bg-white ring ring-default">
        <table class="w-full text-left text-sm">
          <thead class="bg-muted text-muted">
            <tr>
              <th class="p-3 font-medium">Član</th>
              <th class="hidden p-3 font-medium md:table-cell">Mobitel</th>
              <th class="hidden p-3 font-medium lg:table-cell">Učlanjen</th>
              <th class="p-3 text-right font-medium">Bodovi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr
              v-for="member in members"
              :key="member.id"
              class="cursor-pointer hover:bg-muted/50"
              @click="navigateTo(`/backoffice/club/clanovi/${member.id}`)"
            >
              <td class="p-3">
                <p class="font-medium text-highlighted">
                  {{ name(member) }}
                  <UBadge v-if="member.role !== 'user'" size="sm" color="secondary" variant="subtle" :label="roleLabel[member.role]" class="ms-1" />
                  <UBadge v-if="!member.verified" size="sm" color="warning" variant="subtle" label="Nepotvrđen" class="ms-1" />
                </p>
                <p class="text-muted">{{ member.email }}</p>
              </td>
              <td class="hidden p-3 md:table-cell">{{ member.mobile || '—' }}</td>
              <td class="hidden p-3 lg:table-cell">{{ new Date(member.createdAt).toLocaleDateString('hr-HR') }}</td>
              <td class="p-3 text-right font-semibold tabular-nums">{{ formatPoints(member.points) }}</td>
            </tr>
            <tr v-if="!loading && !members.length"><td colspan="4" class="p-8 text-center text-muted">Nema rezultata</td></tr>
          </tbody>
        </table>
      </div>
      <div v-if="total > perPage" class="mt-4 flex justify-center">
        <UPagination v-model:page="page" :total="total" :items-per-page="perPage" />
      </div>
    </template>
  </UDashboardPanel>
</template>
