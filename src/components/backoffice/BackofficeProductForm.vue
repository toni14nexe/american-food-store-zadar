<script setup lang="ts">
import type { EditorToolbarItem, FormError } from '@nuxt/ui'
import type { Product, ProductCategory } from '~/types/webshop'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ product?: Product | null }>()
const emit = defineEmits<{ saved: [] }>()

const { $axios } = useNuxtApp()
const toast = useToast()
const { upload } = useCloudinaryUpload()

type FormState = {
  productCategoryId: string
  name: string
  description: string
  available: boolean
  bestseller: boolean
  price: number
  anchorPrice: number
  discountPriceSwitch: boolean
  discountPrice: number | undefined
  images: string[]
  videos: string[]
}

const emptyState = (): FormState => ({
  productCategoryId: '',
  name: '',
  description: '',
  available: true,
  bestseller: false,
  price: 0,
  anchorPrice: 0,
  discountPriceSwitch: false,
  discountPrice: undefined,
  images: [],
  videos: []
})

const state = reactive<FormState>(emptyState())
const newImages = ref<File[]>([])
const newVideos = ref<File[]>([])
const saving = ref(false)
const anchorTouched = ref(false)
const isEdit = computed(() => !!props.product)

const { data: categories, status: categoriesStatus } = useFetch<ProductCategory[]>(
  '/api/product-category',
  { key: 'bo-categories-flat', query: { withoutHierarchy: true }, server: false, lazy: true }
)
const categoryItems = computed(() =>
  (categories.value ?? []).map(c => ({ label: c.name, value: c.id }))
)

watch(open, isOpen => {
  if (!isOpen) return
  const p = props.product
  Object.assign(
    state,
    p
      ? {
          productCategoryId: p.productCategoryId,
          name: p.name,
          description: p.description ?? '',
          available: p.available !== false,
          bestseller: !!p.bestseller,
          price: Number(p.price),
          anchorPrice: Number(p.anchorPrice ?? p.price),
          discountPriceSwitch: !!p.discountPrice,
          discountPrice: p.discountPrice ? Number(p.discountPrice) : undefined,
          images: [...(p.images ?? [])],
          videos: [...(p.videos ?? [])]
        }
      : emptyState()
  )
  anchorTouched.value = isEdit.value
  newImages.value = []
  newVideos.value = []
})

// While creating, the anchor price follows the regular price until edited manually.
watch(
  () => state.price,
  price => {
    if (!anchorTouched.value) state.anchorPrice = price
  }
)

function makeFirst(index: number) {
  const [image] = state.images.splice(index, 1)
  state.images.unshift(image!)
}

function validate(s: FormState): FormError[] {
  const errors: FormError[] = []
  if (!s.productCategoryId) errors.push({ name: 'productCategoryId', message: 'Odaberite kategoriju' })
  if (!s.name.trim()) errors.push({ name: 'name', message: 'Unesite naziv proizvoda' })
  if (!s.description || s.description === '<p></p>') errors.push({ name: 'description', message: 'Unesite opis proizvoda' })
  if (!s.price || s.price <= 0) errors.push({ name: 'price', message: 'Unesite cijenu' })
  if (!s.anchorPrice || s.anchorPrice <= 0) errors.push({ name: 'anchorPrice', message: 'Unesite sidrenu cijenu' })
  if (s.discountPriceSwitch) {
    if (!s.discountPrice) errors.push({ name: 'discountPrice', message: 'Unesite akcijsku cijenu' })
    else if (s.discountPrice >= s.price)
      errors.push({ name: 'discountPrice', message: 'Akcijska cijena mora biti manja od redovne' })
  }
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    const uploadedImages = await Promise.all(newImages.value.map(file => upload(file, 'image')))
    const uploadedVideos = await Promise.all(newVideos.value.map(file => upload(file, 'video')))

    const payload = {
      ...state,
      name: state.name.trim(),
      images: [...state.images, ...uploadedImages],
      videos: [...state.videos, ...uploadedVideos],
      discountPrice: state.discountPriceSwitch ? state.discountPrice : undefined
    }

    if (isEdit.value) await $axios.put(`/product/${props.product!.id}`, payload)
    else await $axios.post('/product', payload)

    toast.add({
      title: isEdit.value ? 'Proizvod je ažuriran' : 'Proizvod je dodan',
      color: 'success',
      icon: 'i-lucide-check'
    })
    open.value = false
    emit('saved')
  } catch (error) {
    console.error(error)
    if (error instanceof Error && error.message.startsWith('Cloudinary'))
      toast.add({ title: 'Učitavanje datoteke nije uspjelo', color: 'error' })
  } finally {
    saving.value = false
  }
}

const toolbarItems: EditorToolbarItem[][] = [
  [
    { kind: 'heading', level: 2, icon: 'i-lucide-heading-2', 'aria-label': 'Naslov' },
    { kind: 'heading', level: 3, icon: 'i-lucide-heading-3', 'aria-label': 'Podnaslov' }
  ],
  [
    { kind: 'mark', mark: 'bold', icon: 'i-lucide-bold', 'aria-label': 'Podebljano' },
    { kind: 'mark', mark: 'italic', icon: 'i-lucide-italic', 'aria-label': 'Kurziv' },
    { kind: 'mark', mark: 'underline', icon: 'i-lucide-underline', 'aria-label': 'Podcrtano' }
  ],
  [
    { kind: 'bulletList', icon: 'i-lucide-list', 'aria-label': 'Popis' },
    { kind: 'orderedList', icon: 'i-lucide-list-ordered', 'aria-label': 'Numerirani popis' },
    { kind: 'link', icon: 'i-lucide-link', 'aria-label': 'Poveznica' }
  ],
  [
    { kind: 'undo', icon: 'i-lucide-undo', 'aria-label': 'Poništi' },
    { kind: 'redo', icon: 'i-lucide-redo', 'aria-label': 'Ponovi' }
  ]
]

const moneyFormat = { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 } as const
</script>

<template>
  <USlideover
    v-model:open="open"
    :title="isEdit ? 'Uredi proizvod' : 'Novi proizvod'"
    :description="isEdit ? product?.name : 'Dodajte novi proizvod u webshop'"
    :dismissible="!saving"
    :ui="{ content: 'max-w-3xl', body: 'sm:p-6' }"
  >
    <template #body>
      <UForm id="product-form" :state="state" :validate="validate" class="space-y-6" @submit="onSubmit">
        <div class="grid gap-5 sm:grid-cols-2">
          <UFormField label="Naziv" name="name" required class="sm:col-span-2">
            <UInput v-model="state.name" placeholder="Npr. Reese's Peanut Butter Cups 42g" class="w-full" />
          </UFormField>
          <UFormField label="Kategorija" name="productCategoryId" required>
            <USelectMenu
              v-model="state.productCategoryId"
              :items="categoryItems"
              value-key="value"
              :loading="categoriesStatus === 'pending'"
              placeholder="Odaberite kategoriju"
              :search-input="{ placeholder: 'Traži…' }"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Dostupnost" name="available">
            <USwitch
              v-model="state.available"
              :label="state.available ? 'Dostupan' : 'Nedostupan'"
              class="mt-1.5"
            />
          </UFormField>
          <UFormField label="Najprodavanije" name="bestseller" description="Prikazuje proizvod u izdvojenoj kategoriji Najprodavanije na početnoj stranici.">
            <USwitch v-model="state.bestseller" :label="state.bestseller ? 'Da' : 'Ne'" class="mt-1.5" />
          </UFormField>
        </div>

        <UFormField label="Opis" name="description" required>
          <UEditor
            v-slot="{ editor }"
            v-model="state.description"
            content-type="html"
            placeholder="Opis proizvoda, okus, gramatura, sastojci…"
            class="min-h-56 w-full rounded-lg bg-white ring ring-default"
            :ui="{ base: 'px-4 py-3 rich-text' }"
          >
            <UEditorToolbar
              :editor="editor"
              :items="toolbarItems"
              class="sticky top-0 z-10 overflow-x-auto border-b border-default bg-white px-2 py-1"
            />
          </UEditor>
        </UFormField>

        <USeparator label="Cijene" />

        <div class="grid gap-5 sm:grid-cols-2">
          <UFormField label="Cijena" name="price" required>
            <UInputNumber v-model="state.price" :min="0" :step="0.01" :format-options="moneyFormat" class="w-full" />
          </UFormField>
          <UFormField label="Sidrena cijena" name="anchorPrice" required>
            <UInputNumber
              v-model="state.anchorPrice"
              :min="0"
              :step="0.01"
              :format-options="moneyFormat"
              class="w-full"
              @update:model-value="anchorTouched = true"
            />
          </UFormField>
          <UFormField label="Akcijska cijena" name="discountPrice">
            <div class="flex items-center gap-3">
              <USwitch v-model="state.discountPriceSwitch" aria-label="Uključi akciju" />
              <UInputNumber
                v-model="state.discountPrice"
                :min="0"
                :step="0.01"
                :format-options="moneyFormat"
                :disabled="!state.discountPriceSwitch"
                class="w-full"
              />
            </div>
          </UFormField>
        </div>
        <UAlert
          color="neutral"
          variant="subtle"
          icon="i-lucide-info"
          description="Sidrena cijena je referentna cijena proizvoda prema Zakonu o sidrenim cijenama i prikazuje se uz cijenu. Mijenjajte je samo kad je to potrebno."
        />

        <USeparator label="Slike" />

        <div v-if="state.images.length" class="grid grid-cols-3 gap-3 sm:grid-cols-5">
          <div
            v-for="(image, index) in state.images"
            :key="image"
            class="group relative aspect-square overflow-hidden rounded-lg bg-white ring ring-default"
          >
            <img :src="cldImage(image, 240)" alt="" class="size-full object-contain p-1" />
            <UBadge v-if="index === 0" size="sm" class="absolute top-1 left-1">Glavna</UBadge>
            <div class="absolute inset-x-1 bottom-1 flex justify-center gap-1 opacity-0 transition group-hover:opacity-100 max-sm:opacity-100">
              <UButton
                v-if="index > 0"
                size="xs"
                color="neutral"
                variant="solid"
                icon="i-lucide-star"
                aria-label="Postavi kao glavnu"
                @click="makeFirst(index)"
              />
              <UButton
                size="xs"
                color="error"
                variant="solid"
                icon="i-lucide-trash-2"
                aria-label="Ukloni sliku"
                @click="state.images.splice(index, 1)"
              />
            </div>
          </div>
        </div>
        <UFileUpload
          v-model="newImages"
          multiple
          accept="image/*"
          label="Dodajte slike"
          description="JPG ili PNG, preporuka do 1000×1000 px. Nove slike dodaju se iza postojećih."
          layout="grid"
          class="w-full"
        />

        <USeparator label="Video" />

        <ul v-if="state.videos.length" class="space-y-2">
          <li v-for="(video, index) in state.videos" :key="video" class="flex items-center gap-2 rounded-lg bg-white p-2 text-sm ring ring-default">
            <UIcon name="i-lucide-video" class="size-4 shrink-0 text-muted" />
            <a :href="video" target="_blank" class="min-w-0 flex-1 truncate text-primary">{{ video }}</a>
            <UButton size="xs" color="error" variant="ghost" icon="i-lucide-trash-2" aria-label="Ukloni video" @click="state.videos.splice(index, 1)" />
          </li>
        </ul>
        <UFileUpload
          v-model="newVideos"
          multiple
          accept="video/*"
          icon="i-lucide-video"
          label="Dodajte video"
          layout="list"
          class="w-full"
        />
      </UForm>
    </template>

    <template #footer>
      <div class="flex w-full items-center justify-between gap-3">
        <p v-if="saving" class="text-sm text-muted">Spremanje… ne zatvarajte prozor.</p>
        <span v-else />
        <div class="flex gap-2">
          <UButton color="neutral" variant="ghost" label="Odustani" :disabled="saving" @click="open = false" />
          <UButton type="submit" form="product-form" :loading="saving" :label="isEdit ? 'Spremi promjene' : 'Dodaj proizvod'" />
        </div>
      </div>
    </template>
  </USlideover>
</template>
