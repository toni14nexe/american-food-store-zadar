<script setup lang="ts">
import heroImage from '~/assets/images/background.jpeg'
import storyImageLeft from '~/assets/images/dashboard-left.jpg'
import storyImageRight from '~/assets/images/dashboard-right.jpg'
import storeEntranceImage from '~/assets/images/store-entrance.jpg'
import appConfig from '~/appConfig.json'
import type { ProductCategory, ProductListResponse } from '~/types/webshop'

const company = appConfig.companyData
const categoriesStore = useCategoriesStore()

const { data: latest, status } = await useFetch<ProductListResponse>(
  '/api/product',
  {
    key: 'home-latest-products',
    query: { perPage: 8, page: 1, sortBy: 'newest' }
  }
)

const { data: bestsellers } = await useFetch<ProductListResponse>('/api/product', {
  key: 'home-bestseller',
  query: { perPage: 1, page: 1, bestseller: 'true' }
})

/** Finds an active category (root or sub-category) by name, ignoring case. */
function findCategory(name: string, list: ProductCategory[] = categoriesStore.categories): ProductCategory | undefined {
  const wanted = name.toLocaleLowerCase('hr')
  for (const category of list) {
    if (category.name.toLocaleLowerCase('hr') === wanted) return category
    const child = findCategory(name, category.children ?? [])
    if (child) return child
  }
}

// Highlighted collections; a tile shows only once it has something behind it
// (bestseller products marked in the backoffice, or a category of that name).
const highlights = computed(() => {
  const tiles = [
    {
      title: 'NAJPRODAVANIJE',
      to: '/najprodavanije',
      image: bestsellers.value?.products[0]?.images[0] ?? null,
      icon: 'i-lucide-flame',
      show: !!bestsellers.value?.total,
      tone: 'bg-sky-100 text-blue-800'
    },
    ...[
      { name: 'Mystery Box', icon: 'i-lucide-gift', tone: 'bg-pink-100 text-pink-800' },
      { name: 'Božićni pokloni', icon: 'i-lucide-tree-pine', tone: 'bg-emerald-100 text-emerald-800' }
    ].map(item => {
      const category = findCategory(item.name)
      return {
        title: category?.name ?? item.name,
        to: categoryPath(category?.name ?? item.name),
        image: category?.image ?? null,
        icon: item.icon,
        show: !!category,
        tone: item.tone
      }
    })
  ]
  return tiles.filter(tile => tile.show)
})

const faq = [
  {
    label: 'Gdje se nalazi American Food Store Zadar?',
    content: `Nalazimo se u trgovačkom centru City Galleria u Zadru (stari dio), na 2. katu lijevo – adresa je ${company.addressLine1.replace(', Zadar', '')}, ${company.postalCode} Zadar.`
  },
  {
    label: 'Mogu li američke proizvode naručiti online?',
    content:
      'Da. Sve proizvode iz ponude možete naručiti kroz naš webshop. Narudžbu šaljemo diljem Hrvatske putem BoxNow paketomata (5 €) ili poštom na vašu adresu, a za narudžbe od 40 € naviše dostava je besplatna. Dostava na adresu u krugu 10 km od Zadra (Zadar, Bibinje, Sukošan, Kožino…) je uvijek besplatna, a narudžbu možete i besplatno preuzeti osobno u trgovini.'
  },
  {
    label: 'Koji su načini plaćanja?',
    content:
      'Online narudžbe plaćate karticom (Visa, Mastercard, Maestro i dr.) putem sigurnog Stripe sustava. Ako odaberete osobno preuzimanje u trgovini, narudžbu možete platiti i pouzećem pri preuzimanju.'
  },
  {
    label: 'Kakve proizvode prodajete?',
    content:
      'Prodajemo američke slatkiše, čokoladice, grickalice, pića, umake i druge proizvode poznatih američkih brendova – uključujući artikle koje je teško pronaći u klasičnim trgovinama u Hrvatskoj. Ponudu redovito proširujemo.'
  },
  {
    label: 'Kako vas mogu kontaktirati?',
    content: `Nazovite nas na ${company.telephone}, pišite na ${company.email} ili nam pošaljite poruku putem kontakt obrasca na stranici Kontakt.`
  }
]

const features = [
  {
    icon: 'i-lucide-badge-check',
    title: 'Originalni brendovi',
    description: 'Pažljivo biran asortiman američkih proizvoda.'
  },
  {
    icon: 'i-lucide-map-pin',
    title: 'Trgovina u Zadru',
    description: 'City Galleria, 2. kat – svratite i razgledajte.'
  },
  {
    icon: 'i-lucide-package',
    title: 'Besplatna dostava',
    description: 'U krugu 10 km od Zadra uvijek, iznad 40 € za cijelu Hrvatsku.'
  },
  {
    icon: 'i-lucide-shield-check',
    title: 'Sigurno plaćanje',
    description: 'Kartično plaćanje putem Stripe sustava.'
  }
]

useSeoMeta({
  title: appConfig.seo.title,
  titleTemplate: '%s',
  description: appConfig.seo.description,
  ogTitle: appConfig.seo.title,
  ogDescription: appConfig.seo.description
})

useHead({ meta: [{ name: 'keywords', content: appConfig.seo.keywords }] })

useSchemaOrg([
  defineWebPage({ '@type': ['WebPage', 'FAQPage'] }),
  ...faq.map(item =>
    defineQuestion({ name: item.label, acceptedAnswerText: item.content })
  )
])
</script>

<template>
  <div>
    <!-- HERO -->
    <section class="relative overflow-hidden bg-stripes">
      <UContainer class="grid max-w-7xl items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <UBadge
            color="secondary"
            variant="subtle"
            size="lg"
            class="mb-6 rounded-full"
            icon="i-lucide-star"
          >
            Američka trgovina u Zadru
          </UBadge>
          <h1 class="text-4xl leading-[1.05] font-semibold text-highlighted sm:text-5xl lg:text-6xl">
            Okusi Amerike,<br />
            <span class="text-secondary italic">u srcu Zadra.</span>
          </h1>
          <p class="mt-6 max-w-xl text-lg leading-relaxed text-toned">
            {{ appConfig.dashboard.mainParagraph }} Kultne grickalice, slatkiši i
            pića – u trgovini u City Galleriji ili online uz dostavu BoxNow
            paketomatima ili poštom.
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <UButton
              to="/webshop"
              size="xl"
              trailing-icon="i-lucide-arrow-right"
              class="rounded-full px-6"
            >
              Istraži trgovinu
            </UButton>
            <UButton
              to="/kontakt"
              size="xl"
              color="neutral"
              variant="outline"
              icon="i-lucide-map-pin"
              class="rounded-full bg-white px-6"
            >
              Kako do nas
            </UButton>
          </div>
          <div class="mt-8 max-w-xl">
            <ShopSearchForm size="lg" />
          </div>
        </div>

        <div class="relative">
          <div class="overflow-hidden rounded-[2rem] shadow-2xl ring-8 ring-white">
            <img
              :src="heroImage"
              alt="Američki slatkiši, grickalice i pića iz ponude American Food Store Zadar"
              width="1536"
              height="1024"
              fetchpriority="high"
              class="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div
            class="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white p-3 pe-5 shadow-xl ring ring-default sm:-left-6"
          >
            <span class="flex size-11 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
              <UIcon name="i-lucide-truck" class="size-6" />
            </span>
            <span class="text-sm leading-tight">
              <strong class="block text-highlighted">Besplatna dostava</strong>
              <span class="text-muted">do 10 km od Zadra · iznad 40 € cijela HR</span>
            </span>
          </div>
          <div
            class="absolute -top-4 right-4 hidden items-center gap-2 rounded-full bg-brand-900 px-4 py-2 text-sm font-semibold text-white shadow-lg sm:flex"
          >
            <UIcon name="i-lucide-badge-check" class="size-4 text-americana-300" />
            Originalni američki brendovi
          </div>
        </div>
      </UContainer>
    </section>

    <!-- FEATURES -->
    <section aria-label="Prednosti kupnje" class="border-y border-default bg-elevated">
      <UContainer class="grid max-w-7xl grid-cols-2 gap-6 py-8 lg:grid-cols-4">
        <div v-for="feature in features" :key="feature.title" class="flex items-start gap-3">
          <span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UIcon :name="feature.icon" class="size-5" />
          </span>
          <div>
            <h2 class="font-sans text-sm font-bold text-highlighted">{{ feature.title }}</h2>
            <p class="mt-0.5 text-sm text-muted">{{ feature.description }}</p>
          </div>
        </div>
      </UContainer>
    </section>

    <!-- HIGHLIGHTS -->
    <section v-if="highlights.length" aria-label="Izdvojeno" class="pt-12 sm:pt-16">
      <UContainer class="max-w-7xl">
        <div
          class="grid gap-3 sm:gap-5"
          :class="highlights.length === 1 ? 'grid-cols-1 sm:max-w-md' : highlights.length === 2 ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-3'"
        >
          <NuxtLink
            v-for="(tile, index) in highlights"
            :key="tile.to"
            :to="tile.to"
            class="group flex flex-col items-center gap-3 rounded-3xl p-3 transition hover:-translate-y-0.5 hover:shadow-lg sm:gap-4 sm:p-5"
            :class="[tile.tone, highlights.length === 3 && index === 0 ? 'col-span-2 lg:col-span-1' : '']"
          >
            <div class="flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-2xl bg-white">
              <img
                v-if="tile.image"
                :src="cldImage(tile.image, 640)"
                :alt="tile.title"
                width="640"
                height="360"
                loading="lazy"
                decoding="async"
                class="size-full object-cover transition duration-500 group-hover:scale-105"
              />
              <UIcon v-else :name="tile.icon" class="size-14 opacity-70" />
            </div>
            <h2 class="text-center text-xl font-semibold sm:text-3xl">{{ tile.title }}</h2>
          </NuxtLink>
        </div>
      </UContainer>
    </section>

    <!-- CATEGORIES -->
    <section v-if="categoriesStore.categories.length" class="py-16 sm:py-20">
      <UContainer class="max-w-7xl">
        <div class="mb-8 flex items-end justify-between gap-4">
          <div>
            <p class="text-sm font-bold tracking-widest text-secondary uppercase">Kategorije</p>
            <h2 class="mt-2 text-3xl font-semibold text-highlighted sm:text-4xl">
              Što vam se danas jede?
            </h2>
          </div>
          <UButton to="/webshop" variant="link" trailing-icon="i-lucide-arrow-right" class="hidden sm:flex">
            Sve kategorije
          </UButton>
        </div>
        <div class="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          <ShopCategoryCard
            v-for="category in categoriesStore.categories"
            :key="category.id"
            :category="category"
          />
        </div>
      </UContainer>
    </section>

    <!-- LATEST PRODUCTS -->
    <section class="bg-muted/60 py-16 sm:py-20">
      <UContainer class="max-w-7xl">
        <div class="mb-8 flex items-end justify-between gap-4">
          <div>
            <p class="text-sm font-bold tracking-widest text-secondary uppercase">Novo u ponudi</p>
            <h2 class="mt-2 text-3xl font-semibold text-highlighted sm:text-4xl">
              Najnoviji američki proizvodi
            </h2>
          </div>
          <UButton to="/webshop" variant="link" trailing-icon="i-lucide-arrow-right" class="hidden sm:flex">
            Svi proizvodi
          </UButton>
        </div>
        <ShopProductGrid
          :products="latest?.products ?? []"
          :loading="status === 'pending'"
        />
        <div class="mt-8 text-center sm:hidden">
          <UButton to="/webshop" size="lg" class="rounded-full" trailing-icon="i-lucide-arrow-right">
            Svi proizvodi
          </UButton>
        </div>
      </UContainer>
    </section>

    <!-- STORY -->
    <section class="py-16 sm:py-24">
      <UContainer class="grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="grid grid-cols-2 gap-4">
          <img
            :src="storyImageLeft"
            alt="Police s američkim proizvodima u trgovini"
            width="600"
            height="800"
            loading="lazy"
            class="aspect-[3/4] w-full rounded-3xl object-cover shadow-lg"
          />
          <img
            :src="storyImageRight"
            alt="Američke grickalice i slatkiši"
            width="600"
            height="800"
            loading="lazy"
            class="mt-10 aspect-[3/4] w-full rounded-3xl object-cover shadow-lg"
          />
        </div>
        <div class="space-y-8">
          <div>
            <p class="text-sm font-bold tracking-widest text-secondary uppercase">O nama</p>
            <h2 class="mt-2 text-3xl font-semibold text-highlighted sm:text-4xl">
              {{ appConfig.dashboard.leftSideTitle }}
            </h2>
            <p class="mt-4 leading-relaxed text-toned">
              {{ appConfig.dashboard.leftSideText }}
            </p>
          </div>
          <div>
            <h3 class="text-2xl font-semibold text-highlighted">
              {{ appConfig.dashboard.rightSideTitle }}
            </h3>
            <p class="mt-3 leading-relaxed text-toned">
              {{ appConfig.dashboard.rightSideText }}
            </p>
          </div>
          <UButton to="/o-nama" color="neutral" variant="outline" class="rounded-full bg-white" trailing-icon="i-lucide-arrow-right">
            Saznajte više o nama
          </UButton>
        </div>
      </UContainer>
    </section>

    <!-- VISIT + FAQ -->
    <section class="bg-brand-900 py-16 text-brand-100 sm:py-24">
      <UContainer class="grid max-w-7xl gap-12 lg:grid-cols-2">
        <div>
          <p class="text-sm font-bold tracking-widest text-americana-300 uppercase">Posjetite nas</p>
          <h2 class="mt-2 text-3xl font-semibold text-white sm:text-4xl">
            Trgovina u City Galleriji
          </h2>
          <p class="mt-4 max-w-lg leading-relaxed">
            Svratite u našu trgovinu na 2. katu City Galleria shopping centra i
            otkrijte cijelu ponudu uživo.
          </p>
          <ul class="mt-6 space-y-3">
            <li class="flex gap-3">
              <UIcon name="i-lucide-map-pin" class="mt-0.5 size-5 shrink-0 text-americana-300" />
              <span>
                {{ company.addressLine1 }} – {{ company.addressLine2 }},
                {{ company.addressLine3 }}
              </span>
            </li>
            <li class="flex gap-3">
              <UIcon name="i-lucide-phone" class="mt-0.5 size-5 shrink-0 text-americana-300" />
              <a :href="`tel:${company.telephone.replace(/\s/g, '')}`" class="hover:text-white">
                {{ company.telephone }}
              </a>
            </li>
            <li class="flex gap-3">
              <UIcon name="i-lucide-mail" class="mt-0.5 size-5 shrink-0 text-americana-300" />
              <a :href="`mailto:${company.email}`" class="hover:text-white">{{ company.email }}</a>
            </li>
          </ul>
          <div class="mt-8 grid gap-4 sm:grid-cols-5">
            <img
              :src="storeEntranceImage"
              alt="Ulaz u trgovinu American Food Store Zadar u City Galleriji"
              width="768"
              height="1024"
              loading="lazy"
              class="aspect-[4/3] w-full rounded-3xl object-cover object-[center_30%] ring-4 ring-white/10 sm:col-span-2 sm:aspect-auto sm:h-full"
            />
            <div class="overflow-hidden rounded-3xl ring-4 ring-white/10 sm:col-span-3">
              <AppMapEmbed dark />
            </div>
          </div>
        </div>

        <div>
          <p class="text-sm font-bold tracking-widest text-americana-300 uppercase">Česta pitanja</p>
          <h2 class="mt-2 mb-6 text-3xl font-semibold text-white sm:text-4xl">
            Sve što vas zanima
          </h2>
          <UAccordion
            :items="faq"
            type="multiple"
            :default-value="['0']"
            :ui="{
              item: 'border-white/15',
              trigger: 'text-base font-semibold text-white py-4',
              trailingIcon: 'text-americana-300',
              body: 'text-brand-100 leading-relaxed'
            }"
          />
        </div>
      </UContainer>
    </section>
  </div>
</template>
