<script setup lang="ts">
import type { ProductListResponse } from '~/types/webshop'

const props = defineProps<{
  categoryName?: string
  /** Only products marked as bestsellers in the backoffice. */
  bestseller?: boolean
}>()

const PER_PAGE = 12
const route = useRoute()
const router = useRouter()
const categoriesStore = useCategoriesStore()

const sortOptions = [
  { label: 'Najnoviji', value: 'newest', icon: 'i-lucide-sparkles' },
  { label: 'Cijena: niža prema višoj', value: 'lowestPrice', icon: 'i-lucide-arrow-up-narrow-wide' },
  { label: 'Cijena: viša prema nižoj', value: 'highestPrice', icon: 'i-lucide-arrow-down-wide-narrow' }
]

const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const sortBy = computed({
  get: () =>
    sortOptions.some(o => o.value === route.query.sortBy)
      ? String(route.query.sortBy)
      : 'newest',
  set: value =>
    router.replace({ query: { ...route.query, sortBy: value, page: undefined } })
})

const { data, status, error } = await useFetch<ProductListResponse>('/api/product', {
  key: `listing-${props.bestseller ? 'bestseller' : (props.categoryName ?? 'all')}`,
  query: computed(() => ({
    page: page.value,
    perPage: PER_PAGE,
    sortBy: sortBy.value,
    categoryName: props.categoryName || undefined,
    bestseller: props.bestseller ? 'true' : undefined
  }))
})

if (error.value?.statusCode === 404)
  throw createError({ statusCode: 404, statusMessage: 'Kategorija ne postoji', fatal: true })

const total = computed(() => data.value?.total ?? 0)

function pageLink(p: number) {
  return { query: { ...route.query, page: p > 1 ? p : undefined } }
}

watch(page, () => {
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
})

const categoriesOpen = ref(false)
// Close the sheet once a category has been picked.
watch(() => route.path, () => (categoriesOpen.value = false))

defineExpose({ total, data })
</script>

<template>
  <div class="lg:grid lg:grid-cols-[16rem_1fr] lg:items-start lg:gap-8">
    <aside class="hidden lg:sticky lg:top-[calc(var(--ui-header-height)+1.5rem)] lg:block">
      <ShopCategorySidebar :active="categoryName" />
    </aside>

    <div class="min-w-0">
      <!-- Mobile and tablet: category button opening a bottom sheet -->
      <div class="mb-3 flex gap-2 lg:hidden">
        <UDrawer
          v-model:open="categoriesOpen"
          title="Kategorije"
          description="Odaberite kategoriju proizvoda"
          :ui="{ content: 'h-[85dvh]', header: 'pb-2', body: 'p-0 sm:p-0 flex-1 min-h-0', description: 'sr-only' }"
        >
          <UButton
            icon="i-lucide-sliders-horizontal"
            trailing-icon="i-lucide-chevron-down"
            color="neutral"
            variant="outline"
            size="lg"
            class="min-w-0 flex-1 justify-start rounded-full bg-white"
            :ui="{ trailingIcon: 'ms-auto' }"
          >
            <span class="truncate">
              {{ categoryName || 'Sve kategorije' }}
            </span>
          </UButton>

          <template #body>
            <ShopCategorySidebar :active="categoryName" plain />
          </template>
        </UDrawer>

        <UButton
          v-if="categoryName"
          to="/webshop"
          icon="i-lucide-x"
          color="neutral"
          variant="outline"
          size="lg"
          class="rounded-full bg-white"
          aria-label="Prikaži sve kategorije"
        />
      </div>

      <div class="mb-6">
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm text-muted">
            <span class="font-semibold text-highlighted">{{ total }}</span>
            {{ total === 1 ? 'proizvod' : 'proizvoda' }}
            <span v-if="categoryName" class="hidden lg:inline">
              u kategoriji <span class="font-semibold text-highlighted">{{ categoryName }}</span>
            </span>
          </p>
          <USelect
            v-model="sortBy"
            :items="sortOptions"
            aria-label="Sortiranje proizvoda"
            class="w-48 sm:w-60"
            :ui="{ base: 'bg-white' }"
          />
        </div>
      </div>

      <ShopProductGrid
        narrow
        :products="data?.products ?? []"
        :loading="status === 'pending' && !data"
        :class="{ 'opacity-60 transition-opacity': status === 'pending' && data }"
        empty-title="Nema proizvoda u ovoj kategoriji"
        empty-description="Pogledajte ostale kategorije ili cijelu ponudu."
      />

      <div v-if="total > PER_PAGE" class="mt-10 flex justify-center">
        <UPagination
          :page="page"
          :total="total"
          :items-per-page="PER_PAGE"
          :to="pageLink"
          :sibling-count="1"
          show-edges
        />
      </div>
    </div>
  </div>
</template>
