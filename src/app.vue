<script setup lang="ts">
import { hr } from '@nuxt/ui/locale'
import appConfig from '~/appConfig.json'

useSeoMeta({
  ogSiteName: appConfig.title,
  ogLocale: 'hr_HR',
  ogType: 'website',
  ogImage: {
    url: '/og-image.jpg',
    width: 1536,
    height: 1024,
    alt: 'Američki slatkiši, grickalice i pića – American Food Store Zadar'
  },
  twitterCard: 'summary_large_image'
})

useSchemaOrg([
  defineWebSite({
    name: appConfig.title,
    inLanguage: 'hr-HR',
    potentialAction: [
      defineSearchAction({ target: '/pretrazivanje?value={search_term_string}' })
    ]
  }),
  defineWebPage()
])
</script>

<template>
  <UApp :locale="hr" :toaster="{ position: 'top-center' }">
    <NuxtLoadingIndicator color="#b8231f" :height="3" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
