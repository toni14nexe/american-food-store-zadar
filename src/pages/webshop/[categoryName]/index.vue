<script setup lang="ts">
definePageMeta({ key: route => route.path })

const route = useRoute()
const categoriesStore = useCategoriesStore()

const slug = computed(() => decodeURIComponent(String(route.params.categoryName)))
const category = computed(() =>
  categoriesStore.categories.find(c => c.name.toLowerCase() === slug.value.toLowerCase())
)
const name = computed(() => category.value?.name ?? slug.value)
const page = computed(() => Number(route.query.page) || 1)

const description = computed(
  () =>
    `${name.value} iz Amerike – pogledajte ponudu kategorije ${name.value} u American Food Store Zadar. Kupnja online uz dostavu BoxNow paketomatom ili poštom te u trgovini u City Galleriji.`
)

useSeoMeta({
  title: () =>
    page.value > 1
      ? `${name.value} – stranica ${page.value}`
      : `${name.value} – američki proizvodi`,
  description,
  ogDescription: description,
  ogImage: () => (category.value?.image ? cldImage(category.value.image, 1200) : undefined)
})

useSchemaOrg([
  defineWebPage({ '@type': 'CollectionPage', name: name.value })
])
</script>

<template>
  <div>
    <AppPageHeader
      eyebrow="Kategorija"
      :title="name"
      :description="description"
      :breadcrumbs="[
        { label: 'Trgovina', to: '/webshop' },
        { label: name, to: categoryPath(name) }
      ]"
    />

    <UContainer class="max-w-7xl py-10 sm:py-12">
      <ShopListing :category-name="name" />
    </UContainer>
  </div>
</template>
