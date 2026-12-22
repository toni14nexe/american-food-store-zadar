<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const userStore = useUserStore()
const open = ref(false)

useSeoMeta({ robots: 'noindex, nofollow' })

const route = useRoute()
const { $axios } = useNuxtApp()
const isAdmin = computed(() => userStore.role === 'admin')
const close = () => (open.value = false)

// Receipts waiting for review, shown as a badge in the menu.
// Refreshed at most once a minute while moving between pages (the receipts
// page keeps it exact on its own).
const pendingReceipts = useState('bo-pending-receipts', () => 0)
let pendingLoadedAt = 0
async function loadPending() {
  if (!isAdmin.value || Date.now() - pendingLoadedAt < 60_000) return
  pendingLoadedAt = Date.now()
  try {
    pendingReceipts.value = (await $axios.get('/club/admin/receipts?status=pending&countOnly=true')).data.total
  } catch {}
}
onMounted(loadPending)
watch(() => route.path, loadPending)

const links = computed<NavigationMenuItem[][]>(() => {
  const till = { label: 'Blagajna', icon: 'i-lucide-scan-qr-code', to: '/backoffice/blagajna', onSelect: close }
  if (!isAdmin.value) return [[till], []]
  return [
    [
      { label: 'Webshop', type: 'label' },
      { label: 'Proizvodi', icon: 'i-lucide-package', to: '/backoffice/proizvodi', onSelect: close },
      { label: 'Kategorije', icon: 'i-lucide-tags', to: '/backoffice/kategorije', onSelect: close },
      { label: 'Narudžbe', icon: 'i-lucide-receipt-text', to: '/backoffice/narudzbe', onSelect: close },
      { label: 'Kodovi za popust', icon: 'i-lucide-badge-percent', to: '/backoffice/popusti', onSelect: close },
      { label: 'American Club', type: 'label' },
      { label: 'Pregled', icon: 'i-lucide-chart-line', to: '/backoffice/club', exact: true, onSelect: close },
      {
        label: 'Računi',
        icon: 'i-lucide-scan-text',
        to: '/backoffice/club/racuni',
        badge: pendingReceipts.value ? { label: String(pendingReceipts.value), color: 'secondary', variant: 'solid' } : undefined,
        onSelect: close
      },
      { label: 'Članovi', icon: 'i-lucide-users', to: '/backoffice/club/clanovi', onSelect: close },
      { label: 'Nagrade', icon: 'i-lucide-gift', to: '/backoffice/club/nagrade', onSelect: close },
      { label: 'Akcije', icon: 'i-lucide-sparkles', to: '/backoffice/club/akcije', onSelect: close },
      { label: 'Kuponi', icon: 'i-lucide-ticket', to: '/backoffice/club/kuponi', onSelect: close },
      { label: 'Obavijesti', icon: 'i-lucide-megaphone', to: '/backoffice/club/obavijesti', onSelect: close },
      till
    ],
    [
      { label: 'Postavke kluba', icon: 'i-lucide-sliders-horizontal', to: '/backoffice/club/postavke', onSelect: close },
      { label: 'Postavke', icon: 'i-lucide-settings', to: '/backoffice/postavke', onSelect: close },
      { label: 'Otvori web stranicu', icon: 'i-lucide-external-link', to: '/', target: '_blank' }
    ]
  ]
})

function logout() {
  userStore.logout()
  navigateTo('/backoffice/prijava')
}
</script>

<template>
  <UDashboardGroup unit="rem" storage="local">
    <UDashboardSidebar
      id="backoffice"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated"
      :ui="{ footer: 'border-t border-default' }"
    >
      <template #header="{ collapsed }">
        <NuxtLink :to="isAdmin ? '/backoffice/proizvodi' : '/backoffice/blagajna'" class="flex items-center gap-2">
          <img src="/favicon.svg" alt="" class="size-8 shrink-0" />
          <span v-if="!collapsed" class="font-serif text-lg font-semibold text-highlighted">Backoffice</span>
        </NuxtLink>
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu :collapsed="collapsed" :items="links[0]" orientation="vertical" tooltip popover />
        <UNavigationMenu :collapsed="collapsed" :items="links[1]" orientation="vertical" tooltip class="mt-auto" />
      </template>

      <template #footer="{ collapsed }">
        <UButton
          :label="collapsed ? undefined : 'Odjava'"
          icon="i-lucide-log-out"
          color="neutral"
          variant="ghost"
          block
          :square="collapsed"
          @click="logout"
        />
      </template>
    </UDashboardSidebar>

    <slot />
  </UDashboardGroup>
</template>
