<script setup lang="ts">
const route = useRoute()
const page = computed(() => Number(route.query.page) || 1)

const description =
  'Webshop s originalnim američkim slatkišima, grickalicama, pićima i umacima. Naručite online uz dostavu BoxNow paketomatima ili poštom, ili preuzmite u trgovini u Zadru.'

useSeoMeta({
  title: () => (page.value > 1 ? `Trgovina – stranica ${page.value}` : 'Trgovina – američki proizvodi online'),
  description,
  ogDescription: description
})
</script>

<template>
  <div>
    <AppPageHeader
      eyebrow="Webshop"
      title="Američki proizvodi online"
      :description="description"
      :breadcrumbs="[{ label: 'Trgovina', to: '/webshop' }]"
    >
      <div class="mt-6 max-w-xl">
        <ShopSearchForm />
      </div>
    </AppPageHeader>

    <UContainer class="max-w-7xl py-10 sm:py-12">
      <ShopListing />
    </UContainer>
  </div>
</template>
