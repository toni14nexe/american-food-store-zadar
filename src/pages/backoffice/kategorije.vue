<script setup lang="ts">
import type { FormError, TableColumn } from '@nuxt/ui'
import type { ProductCategory } from '~/types/webshop'

definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Kategorije · Backoffice' })

const { $axios } = useNuxtApp()
const toast = useToast()
const { upload } = useCloudinaryUpload()

const tab = ref<'active' | 'deleted'>('active')
const search = ref('')
const debouncedSearch = ref('')
watch(search, debounce((v: string) => (debouncedSearch.value = v), 300))

const { data, status, refresh } = useFetch<ProductCategory[]>('/api/product-category', {
  key: 'bo-categories',
  server: false,
  query: computed(() => ({
    search: debouncedSearch.value,
    ...(tab.value === 'deleted' ? { deletedOnly: 'true' } : { withoutHierarchy: 'true' })
  }))
})

// Create / edit
const form = reactive({
  open: false,
  item: null as ProductCategory | null,
  name: '',
  image: null as string | null,
  file: null as File | null,
  saving: false
})

function openForm(item: ProductCategory | null = null) {
  Object.assign(form, { open: true, item, name: item?.name ?? '', image: item?.image ?? null, file: null })
}

function validate(s: typeof form): FormError[] {
  return s.name.trim() ? [] : [{ name: 'name', message: 'Unesite naziv kategorije' }]
}

async function save() {
  form.saving = true
  try {
    const image = form.file ? await upload(form.file, 'image') : form.image
    const payload = { name: form.name.trim(), image, parentId: form.item?.parentId ?? null }
    if (form.item) await $axios.put(`/product-category/${form.item.id}`, payload)
    else await $axios.post('/product-category', payload)
    toast.add({ title: form.item ? 'Kategorija je ažurirana' : 'Kategorija je dodana', color: 'success', icon: 'i-lucide-check' })
    form.open = false
    refresh()
    useCategoriesStore().loaded = false
  } catch (error) {
    console.error(error)
  } finally {
    form.saving = false
  }
}

// Delete / restore
const confirm = reactive({ open: false, item: null as ProductCategory | null, loading: false })

async function runConfirm() {
  if (!confirm.item) return
  confirm.loading = true
  try {
    if (tab.value === 'active') await $axios.delete(`/product-category/${confirm.item.id}`)
    else await $axios.patch(`/product-category/${confirm.item.id}/unarchive`)
    toast.add({ title: tab.value === 'active' ? 'Kategorija je obrisana' : 'Kategorija je vraćena', color: 'success' })
    confirm.open = false
    refresh()
  } finally {
    confirm.loading = false
  }
}

const columns: TableColumn<ProductCategory>[] = [
  { id: 'image', header: '' },
  { accessorKey: 'name', header: 'Naziv' },
  { id: 'actions', header: '' }
]
</script>

<template>
  <UDashboardPanel id="categories">
    <template #header>
      <UDashboardNavbar title="Kategorije" icon="i-lucide-tags">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <UButton icon="i-lucide-plus" label="Dodaj kategoriju" @click="openForm()" />
        </template>
      </UDashboardNavbar>
      <UDashboardToolbar>
        <template #left>
          <UTabs
            v-model="tab"
            :items="[
              { label: 'Aktivne', value: 'active', icon: 'i-lucide-tags' },
              { label: 'Obrisane', value: 'deleted', icon: 'i-lucide-archive' }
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
        :data="data ?? []"
        :columns="columns"
        :loading="status === 'pending'"
        empty="Nema kategorija"
        class="rounded-xl bg-white ring ring-default"
      >
        <template #image-cell="{ row }">
          <img
            v-if="row.original.image"
            :src="cldImage(row.original.image, 120)"
            alt=""
            class="h-10 w-14 rounded-md object-cover ring ring-default"
          />
          <div v-else class="flex h-10 w-14 items-center justify-center rounded-md bg-muted">
            <UIcon name="i-lucide-image-off" class="size-4 text-dimmed" />
          </div>
        </template>
        <template #name-cell="{ row }">
          <span class="font-medium text-highlighted">{{ row.original.name }}</span>
        </template>
        <template #actions-cell="{ row }">
          <div class="flex justify-end gap-1">
            <template v-if="tab === 'active'">
              <UButton :to="categoryPath(row.original.name)" target="_blank" icon="i-lucide-external-link" color="neutral" variant="ghost" aria-label="Otvori na webu" />
              <UButton icon="i-lucide-pencil" color="neutral" variant="ghost" aria-label="Uredi" @click="openForm(row.original)" />
              <UButton icon="i-lucide-trash-2" color="error" variant="ghost" aria-label="Obriši" @click="Object.assign(confirm, { open: true, item: row.original })" />
            </template>
            <UButton
              v-else
              icon="i-lucide-archive-restore"
              label="Vrati"
              color="neutral"
              variant="outline"
              size="sm"
              @click="Object.assign(confirm, { open: true, item: row.original })"
            />
          </div>
        </template>
      </UTable>
    </template>
  </UDashboardPanel>

  <UModal
    v-model:open="form.open"
    :title="form.item ? 'Uredi kategoriju' : 'Nova kategorija'"
    :dismissible="!form.saving"
  >
    <template #body>
      <UForm id="category-form" :state="form" :validate="validate" class="space-y-5" @submit="save">
        <UFormField label="Naziv" name="name" required help="Naziv se koristi i u adresi stranice kategorije.">
          <UInput v-model="form.name" placeholder="Npr. Slatkiši" class="w-full" />
        </UFormField>
        <UFormField label="Slika" name="image" help="Preporuka: JPG, do 800×600 px.">
          <div class="space-y-3">
            <img
              v-if="form.image && !form.file"
              :src="cldImage(form.image, 400)"
              alt=""
              class="aspect-[4/3] w-48 rounded-lg object-cover ring ring-default"
            />
            <UFileUpload v-model="form.file" accept="image/*" label="Odaberite novu sliku" class="w-full" />
          </div>
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" label="Odustani" :disabled="form.saving" @click="form.open = false" />
        <UButton type="submit" form="category-form" :loading="form.saving" :label="form.item ? 'Spremi' : 'Dodaj'" />
      </div>
    </template>
  </UModal>

  <BackofficeConfirmModal
    v-model:open="confirm.open"
    :title="tab === 'active' ? 'Obrisati kategoriju?' : 'Vratiti kategoriju?'"
    :description="
      tab === 'active'
        ? `Kategorija „${confirm.item?.name}” bit će skrivena iz webshopa. Možete je kasnije vratiti.`
        : `Kategorija „${confirm.item?.name}” ponovno će biti vidljiva.`
    "
    :confirm-label="tab === 'active' ? 'Obriši' : 'Vrati'"
    :color="tab === 'active' ? 'error' : 'primary'"
    :loading="confirm.loading"
    @confirm="runConfirm"
  />
</template>
