<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Order } from '~/types/webshop'

definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Narudžbe · Backoffice' })

const PER_PAGE = 15
const { $axios } = useNuxtApp()

type SortBy = 'orderNumber' | 'buyerFullname' | 'totalPrice'

const search = ref('')
const debouncedSearch = ref('')
const page = ref(1)
const sort = reactive<{ by: SortBy; dir: 'asc' | 'desc' }>({ by: 'orderNumber', dir: 'desc' })
watch(search, debounce((v: string) => { debouncedSearch.value = v; page.value = 1 }, 300))

const { data, status } = useFetch<{ orders: Order[]; total: number }>('/api/order', {
  key: 'bo-orders',
  server: false,
  headers: computed(() => ({ authorization: `Bearer ${useUserStore().token}` })),
  query: computed(() => ({
    page: page.value,
    perPage: PER_PAGE,
    search: debouncedSearch.value,
    sort: sort.dir,
    sortBy: sort.by
  }))
})

function toggleSort(by: SortBy) {
  if (sort.by === by) sort.dir = sort.dir === 'asc' ? 'desc' : 'asc'
  else Object.assign(sort, { by, dir: 'desc' })
  page.value = 1
}

function sortHeader(label: string, by: SortBy) {
  return () =>
    h(resolveComponent('UButton'), {
      label,
      color: 'neutral',
      variant: 'ghost',
      class: '-mx-2.5',
      trailingIcon:
        sort.by !== by ? 'i-lucide-arrow-up-down' : sort.dir === 'asc' ? 'i-lucide-arrow-up-narrow-wide' : 'i-lucide-arrow-down-wide-narrow',
      onClick: () => toggleSort(by)
    })
}

const columns: TableColumn<Order>[] = [
  { accessorKey: 'orderNumber', header: sortHeader('Broj', 'orderNumber') },
  { accessorKey: 'buyerFullname', header: sortHeader('Kupac', 'buyerFullname') },
  { accessorKey: 'totalPrice', header: sortHeader('Iznos', 'totalPrice') },
  { accessorKey: 'shipping', header: 'Dostava' },
  { accessorKey: 'payment', header: 'Plaćanje' },
  { accessorKey: 'createdAt', header: 'Vrijeme' }
]

const selected = ref<Order | null>(null)
const detailOpen = computed({
  get: () => !!selected.value,
  set: value => { if (!value) selected.value = null }
})

// Export
const exportState = reactive({ open: false, showProducts: false, from: '', to: '', loading: false })

async function exportXml() {
  exportState.loading = true
  try {
    const params = new URLSearchParams({ showProducts: String(exportState.showProducts) })
    if (exportState.from) params.set('fromDate', new Date(`${exportState.from}T00:00:00`).toISOString())
    if (exportState.to) params.set('toDate', new Date(`${exportState.to}T23:59:59`).toISOString())
    const response = await $axios.get(`/order/export?${params}`, { responseType: 'blob' })
    const url = URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.download = `narudzbe-${new Date().toISOString().slice(0, 10)}.xml`
    link.click()
    URL.revokeObjectURL(url)
    exportState.open = false
  } finally {
    exportState.loading = false
  }
}
</script>

<template>
  <UDashboardPanel id="orders">
    <template #header>
      <UDashboardNavbar title="Narudžbe" icon="i-lucide-receipt-text">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <UButton icon="i-lucide-download" label="Izvoz XML" color="neutral" variant="outline" @click="exportState.open = true" />
        </template>
      </UDashboardNavbar>
      <UDashboardToolbar>
        <template #left>
          <UInput v-model="search" icon="i-lucide-search" placeholder="Broj narudžbe ili kupac…" class="w-64" />
        </template>
        <template #right>
          <span class="text-sm text-muted">Ukupno: {{ data?.total ?? 0 }}</span>
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <UTable
        :data="data?.orders ?? []"
        :columns="columns"
        :loading="status === 'pending'"
        empty="Nema narudžbi"
        class="rounded-xl bg-white ring ring-default"
        :ui="{ tr: 'cursor-pointer' }"
        @select="(_e: Event, row: any) => (selected = row.original)"
      >
        <template #orderNumber-cell="{ row }">
          <span class="font-semibold text-highlighted">#{{ row.original.orderNumber }}</span>
        </template>
        <template #totalPrice-cell="{ row }">
          <span class="font-semibold">{{ formatPrice(row.original.totalPrice) }}</span>
          <UBadge
            v-if="row.original.discountCode"
            :label="row.original.discountCode"
            icon="i-lucide-badge-percent"
            color="success"
            variant="subtle"
            size="sm"
            class="ms-2"
          />
        </template>
        <template #payment-cell="{ row }">
          <UBadge
            :color="row.original.payment === 'Pouzećem' ? 'warning' : 'success'"
            variant="subtle"
            :label="row.original.payment"
          />
        </template>
        <template #createdAt-cell="{ row }">
          {{ formatISOToDatetime(row.original.createdAt) }}
        </template>
      </UTable>

      <div v-if="(data?.total ?? 0) > PER_PAGE" class="flex justify-center">
        <UPagination v-model:page="page" :total="data?.total ?? 0" :items-per-page="PER_PAGE" />
      </div>
    </template>
  </UDashboardPanel>

  <USlideover v-model:open="detailOpen" :title="`Narudžba #${selected?.orderNumber}`" :description="selected ? formatISOToDatetime(selected.createdAt) : ''">
    <template #body>
      <div v-if="selected" class="space-y-6 text-sm">
        <section>
          <h3 class="mb-2 font-sans text-xs font-bold tracking-widest text-muted uppercase">Kupac</h3>
          <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
            <dt class="text-muted">Ime</dt><dd class="font-medium">{{ selected.buyerFullname }}</dd>
            <dt class="text-muted">Email</dt><dd><a :href="`mailto:${selected.buyerEmail}`" class="text-primary">{{ selected.buyerEmail }}</a></dd>
            <dt class="text-muted">Telefon</dt><dd><a v-if="selected.buyerNumber" :href="`tel:${selected.buyerNumber}`" class="text-primary">{{ selected.buyerNumber }}</a><span v-else>—</span></dd>
            <dt class="text-muted">Adresa</dt><dd>{{ selected.buyerAddress }}, {{ selected.buyerZipCode }} {{ selected.buyerPlace }}, {{ selected.buyerCountry }}</dd>
          </dl>
        </section>
        <section>
          <h3 class="mb-2 font-sans text-xs font-bold tracking-widest text-muted uppercase">Narudžba</h3>
          <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
            <dt class="text-muted">Dostava</dt><dd>{{ selected.shipping }}</dd>
            <dt class="text-muted">Plaćanje</dt><dd>{{ selected.payment }}</dd>
            <dt class="text-muted">Napomena</dt><dd class="whitespace-pre-line">{{ selected.description || '—' }}</dd>
          </dl>
        </section>
        <section>
          <h3 class="mb-2 font-sans text-xs font-bold tracking-widest text-muted uppercase">Proizvodi</h3>
          <ul class="divide-y divide-default rounded-lg ring ring-default">
            <li v-for="item in selected.list" :key="item.id" class="flex items-center gap-3 p-3">
              <img v-if="item.image" :src="cldImage(item.image, 96)" alt="" class="size-10 rounded object-contain ring ring-default" />
              <div class="flex-1">
                <p class="font-medium">{{ item.name }}</p>
                <p class="text-muted">{{ item.quantity }} × {{ formatPrice(item.price) }}</p>
              </div>
              <p class="font-semibold">{{ formatPrice(item.totalPrice) }}</p>
            </li>
          </ul>
          <p v-if="selected.discountCode" class="mt-3 flex justify-between text-success">
            <span>Kod za popust <strong>{{ selected.discountCode }}</strong></span>
            <span class="font-semibold">−{{ formatPrice(selected.discountAmount) }}</span>
          </p>
          <p class="mt-3 flex justify-between text-base font-bold">
            <span>Ukupno</span><span>{{ formatPrice(selected.totalPrice) }}</span>
          </p>
        </section>
      </div>
    </template>
  </USlideover>

  <UModal v-model:open="exportState.open" title="Izvoz narudžbi" description="Preuzmite narudžbe u XML formatu.">
    <template #body>
      <div class="space-y-5">
        <USwitch v-model="exportState.showProducts" label="Prikaži proizvode (jedan redak po proizvodu)" />
        <div class="grid grid-cols-2 gap-4">
          <UFormField label="Od datuma" help="Prazno = sve">
            <UInput v-model="exportState.from" type="date" class="w-full" />
          </UFormField>
          <UFormField label="Do datuma">
            <UInput v-model="exportState.to" type="date" class="w-full" />
          </UFormField>
        </div>
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" label="Odustani" @click="exportState.open = false" />
        <UButton icon="i-lucide-download" label="Preuzmi XML" :loading="exportState.loading" @click="exportXml" />
      </div>
    </template>
  </UModal>
</template>
