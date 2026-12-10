<script setup lang="ts">
import appConfig from '~/appConfig.json'
import left from '~/assets/images/about-us-left.jpg'
import right from '~/assets/images/about-us-right.jpg'
import storeEntrance from '~/assets/images/store-entrance.jpg'

const about = appConfig.aboutUs
const company = appConfig.companyData

const description =
  'Upoznajte American Food Store Zadar – trgovinu američkih slatkiša, grickalica i pića u City Galleriji. Naša priča, misija i zašto biramo američke proizvode.'

useSeoMeta({
  title: 'O nama – američka trgovina u Zadru',
  description,
  ogDescription: description
})

useSchemaOrg([defineWebPage({ '@type': 'AboutPage' })])
</script>

<template>
  <div>
    <AppPageHeader
      eyebrow="O nama"
      title="Mali komad Amerike u Zadru"
      :description="about.mainParagraph"
      :breadcrumbs="[{ label: 'O nama', to: '/o-nama' }]"
    />

    <UContainer class="max-w-7xl py-12 sm:py-16">
      <p class="mx-auto max-w-3xl text-center font-serif text-xl leading-relaxed text-highlighted sm:text-2xl">
        {{ about.secondParagraph }}
      </p>

      <div class="mt-16 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="lg:order-2">
          <img :src="storeEntrance" alt="Ulaz u trgovinu American Food Store Zadar u City Galleriji" width="768" height="1024" class="aspect-[4/3] w-full rounded-3xl object-cover object-[center_30%] shadow-lg" />
        </div>
        <div>
          <h2 class="text-3xl font-semibold text-highlighted">Naša trgovina</h2>
          <p class="mt-4 leading-relaxed text-toned">
            Osim webshopa, čekamo vas i uživo – u City Galleriji (stari dio), {{ company.addressLine3 }}.
            Prepoznat ćete nas po zvjezdicama na izlogu. Svratite, razgledajte cijelu ponudu i pronađite svoje omiljene američke okuse.
          </p>
        </div>
      </div>

      <div class="mt-16 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <img :src="left" alt="Američke grickalice" width="800" height="600" loading="lazy" class="aspect-[4/3] w-full rounded-3xl object-cover" />
        <div>
          <h2 class="text-3xl font-semibold text-highlighted">{{ about.leftSideTitle }}</h2>
          <p class="mt-4 leading-relaxed text-toned">{{ about.leftSideText }}</p>
        </div>
      </div>

      <div class="mt-16 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="lg:order-2">
          <img :src="right" alt="Američki slatkiši i pića" width="800" height="600" loading="lazy" class="aspect-[4/3] w-full rounded-3xl object-cover" />
        </div>
        <div>
          <h2 class="text-3xl font-semibold text-highlighted">{{ about.rightSideTitle }}</h2>
          <p class="mt-4 leading-relaxed text-toned">{{ about.rightSideText }}</p>
        </div>
      </div>
    </UContainer>

    <section class="bg-brand-900 py-14 text-brand-100">
      <UContainer class="flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h2 class="text-2xl font-semibold text-white sm:text-3xl">Posjetite nas u City Galleriji</h2>
          <p class="mt-2">
            {{ company.addressLine1 }} – {{ company.addressLine2 }}, {{ company.addressLine3 }}
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <UButton to="/kontakt" size="lg" color="secondary" class="rounded-full" icon="i-lucide-map-pin">
            Kontakt i lokacija
          </UButton>
          <UButton to="/webshop" size="lg" color="neutral" variant="outline" class="rounded-full bg-white" icon="i-lucide-store">
            Webshop
          </UButton>
        </div>
      </UContainer>
    </section>
  </div>
</template>
