<script setup lang="ts">
import type { Product } from '~/types/webshop'

const PER_PAGE = 12
const route = useRoute()

const term = computed(() => String(route.query.value ?? '').trim())
const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const validTerm = computed(() => term.value.length >= 3 && term.value.length <= 100)

const { data, status } = await useFetch<{ products: Product[]; totalProducts: number }>(
  '/api/search',
  {
    key: 'search',
    query: computed(() => ({ value: term.value, page: page.value, perPage: PER_PAGE })),
    immediate: validTerm.value,
    watch: [term, page],
    default: () => ({ products: [], totalProducts: 0 })
  }
)

const total = computed(() => data.value?.totalProducts ?? 0)

useSeoMeta({
  title: () => (term.value ? `Pretraživanje: ${term.value}` : 'Pretraživanje'),
  description: 'Rezultati pretraživanja američkih proizvoda u webshopu American Food Store Zadar.',
  robots: 'noindex, follow'
})
</script>

<template>
  <div>
    <AppPageHeader
      eyebrow="Pretraživanje"
      :title="term ? `„${term}”` : 'Pretraživanje'"
      :description="
        validTerm && status !== 'pending'
          ? `Pronađeno ${total} ${total === 1 ? 'proizvod' : 'proizvoda'}.`
          : undefined
      "
    >
      <div class="mt-6 max-w-xl">
        <ShopSearchForm :initial-value="term" />
      </div>
    </AppPageHeader>

    <UContainer class="max-w-7xl py-10 sm:py-12">
      <UEmpty
        v-if="!validTerm"
        icon="i-lucide-search"
        title="Upišite što tražite"
        description="Pojam za pretraživanje treba imati između 3 i 100 znakova."
        variant="naked"
        class="py-16"
      />
      <template v-else>
        <ShopProductGrid
          :products="data?.products ?? []"
          :loading="status === 'pending'"
          empty-title="Nismo pronašli proizvode"
          :empty-description="`Za pojam „${term}” nema rezultata. Pokušajte s drugim pojmom ili pogledajte cijelu ponudu.`"
        />
        <div v-if="total > PER_PAGE" class="mt-10 flex justify-center">
          <UPagination
            :page="page"
            :total="total"
            :items-per-page="PER_PAGE"
            :to="(p: number) => ({ query: { ...route.query, page: p > 1 ? p : undefined } })"
            show-edges
          />
        </div>
      </template>
    </UContainer>
  </div>
</template>
