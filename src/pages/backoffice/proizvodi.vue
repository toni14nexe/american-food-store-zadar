<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Product, ProductListResponse } from '~/types/webshop'

definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Proizvodi · Backoffice' })

const PER_PAGE = 15
const { $axios } = useNuxtApp()
const toast = useToast()

const tab = ref<'active' | 'deleted'>('active')
const search = ref('')
const debouncedSearch = ref('')
const page = ref(1)
const setSearch = debounce((value: string) => {
  debouncedSearch.value = value
  page.value = 1
}, 300)
watch(search, setSearch)
watch(tab, () => (page.value = 1))

const { data, status, refresh } = useFetch<ProductListResponse>('/api/product', {
  key: 'bo-products',
  server: false,
  // scope=admin: full records, never served from the CDN cache.
  query: computed(() => ({
    scope: 'admin',
    page: page.value,
    perPage: PER_PAGE,
    search: debouncedSearch.value,
    deletedOnly: tab.value === 'deleted' ? 'true' : undefined
  }))
})

const formOpen = ref(false)
const editing = ref<Product | null>(null)
const confirm = reactive<{ open: boolean; product: Product | null; loading: boolean }>({
  open: false,
  product: null,
  loading: false
})

function openForm(product: Product | null = null) {
  editing.value = product
  formOpen.value = true
}

function askConfirm(product: Product) {
  confirm.product = product
  confirm.open = true
}

async function runConfirm() {
  if (!confirm.product) return
  confirm.loading = true
  try {
    if (tab.value === 'active') await $axios.delete(`/product/${confirm.product.id}`)
    else await $axios.patch(`/product/${confirm.product.id}/unarchive`)
    toast.add({
      title: tab.value === 'active' ? 'Proizvod je obrisan' : 'Proizvod je vraćen',
      color: 'success',
      icon: 'i-lucide-check'
    })
    confirm.open = false
    refresh()
  } finally {
    confirm.loading = false
  }
}

const columns: TableColumn<Product>[] = [
  { id: 'image', header: '' },
  { accessorKey: 'name', header: 'Naziv' },
  { id: 'category', header: 'Kategorija', accessorFn: row => row.productCategory?.name },
  { id: 'price', header: 'Cijena' },
  { id: 'anchorPrice', header: 'Sidrena', accessorFn: row => formatPrice(row.anchorPrice) },
  { id: 'available', header: 'Status' },
  { id: 'actions', header: '' }
]
</script>

<template>
  <UDashboardPanel id="products">
    <template #header>
      <UDashboardNavbar title="Proizvodi" icon="i-lucide-package">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <UButton icon="i-lucide-plus" label="Dodaj proizvod" @click="openForm()" />
        </template>
      </UDashboardNavbar>
      <UDashboardToolbar>
        <template #left>
          <UTabs
            v-model="tab"
            :items="[
              { label: 'Aktivni', value: 'active', icon: 'i-lucide-package-check' },
              { label: 'Obrisani', value: 'deleted', icon: 'i-lucide-archive' }
            ]"
            :content="false"
            size="sm"
            variant="link"
          />
        </template>
        <template #right>
          <UInput v-model="search" icon="i-lucide-search" placeholder="Pretraži naziv…" class="w-56" />
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <UTable
        :data="data?.products ?? []"
        :columns="columns"
        :loading="status === 'pending'"
        empty="Nema proizvoda"
        sticky
        class="rounded-xl bg-white ring ring-default"
      >
        <template #image-cell="{ row }">
          <img
            v-if="row.original.images?.[0]"
            :src="cldImage(row.original.images[0], 96)"
            alt=""
            class="size-10 rounded-md object-contain ring ring-default"
          />
          <div v-else class="flex size-10 items-center justify-center rounded-md bg-muted">
            <UIcon name="i-lucide-image-off" class="size-4 text-dimmed" />
          </div>
        </template>
        <template #name-cell="{ row }">
          <span class="line-clamp-2 max-w-xs font-medium whitespace-normal text-highlighted">{{ row.original.name }}</span>
        </template>
        <template #price-cell="{ row }">
          <span :class="{ 'text-secondary font-semibold': row.original.discountPrice }">
            {{ formatPrice(finalPrice(row.original)) }}
          </span>
          <span v-if="row.original.discountPrice" class="ms-1 text-xs text-muted line-through">
            {{ formatPrice(row.original.price) }}
          </span>
        </template>
        <template #available-cell="{ row }">
          <UBadge
            :color="row.original.available !== false ? 'success' : 'error'"
            variant="subtle"
            :label="row.original.available !== false ? 'Dostupno' : 'Nedostupno'"
          />
        </template>
        <template #actions-cell="{ row }">
          <div class="flex justify-end gap-1">
            <template v-if="tab === 'active'">
              <UButton
                :to="productPath(row.original)"
                target="_blank"
                icon="i-lucide-external-link"
                color="neutral"
                variant="ghost"
                aria-label="Otvori na webu"
              />
              <UButton icon="i-lucide-pencil" color="neutral" variant="ghost" aria-label="Uredi" @click="openForm(row.original)" />
              <UButton icon="i-lucide-trash-2" color="error" variant="ghost" aria-label="Obriši" @click="askConfirm(row.original)" />
            </template>
            <UButton
              v-else
              icon="i-lucide-archive-restore"
              label="Vrati"
              color="neutral"
              variant="outline"
              size="sm"
              @click="askConfirm(row.original)"
            />
          </div>
        </template>
      </UTable>

      <div v-if="(data?.total ?? 0) > PER_PAGE" class="flex justify-center">
        <UPagination v-model:page="page" :total="data?.total ?? 0" :items-per-page="PER_PAGE" />
      </div>
    </template>
  </UDashboardPanel>

  <BackofficeProductForm v-model:open="formOpen" :product="editing" @saved="refresh" />

  <BackofficeConfirmModal
    v-model:open="confirm.open"
    :title="tab === 'active' ? 'Obrisati proizvod?' : 'Vratiti proizvod?'"
    :description="
      tab === 'active'
        ? `„${confirm.product?.name}” bit će uklonjen iz webshopa. Možete ga kasnije vratiti.`
        : `„${confirm.product?.name}” ponovno će biti vidljiv u webshopu.`
    "
    :confirm-label="tab === 'active' ? 'Obriši' : 'Vrati'"
    :color="tab === 'active' ? 'error' : 'primary'"
    :loading="confirm.loading"
    @confirm="runConfirm"
  />
</template>
