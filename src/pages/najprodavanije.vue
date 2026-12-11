<script setup lang="ts">
const route = useRoute()
const page = computed(() => Number(route.query.page) || 1)

const description =
  'Najprodavaniji američki slatkiši, grickalice i pića u American Food Store Zadar – favoriti naših kupaca na jednom mjestu.'

useSeoMeta({
  title: () => (page.value > 1 ? `Najprodavanije – stranica ${page.value}` : 'Najprodavanije – američki favoriti'),
  description,
  ogDescription: description
})

useSchemaOrg([defineWebPage({ '@type': 'CollectionPage', name: 'Najprodavanije' })])
</script>

<template>
  <div>
    <AppPageHeader
      eyebrow="Izdvojeno"
      title="NAJPRODAVANIJE"
      :description="description"
      :breadcrumbs="[
        { label: 'Trgovina', to: '/webshop' },
        { label: 'NAJPRODAVANIJE', to: '/najprodavanije' }
      ]"
    />

    <UContainer class="max-w-7xl py-10 sm:py-12">
      <ShopListing bestseller />
    </UContainer>
  </div>
</template>
