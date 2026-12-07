<script setup lang="ts">
import appConfig from '~/appConfig.json'

const categoriesStore = useCategoriesStore()
const company = appConfig.companyData
const year = new Date().getFullYear()
const copyright =
  String(year) === appConfig.copyrightYear
    ? appConfig.copyrightYear
    : `${appConfig.copyrightYear}–${year}`

const infoLinks = [
  { label: 'O nama', to: '/o-nama' },
  { label: 'Kontakt', to: '/kontakt' },
  { label: 'American Club', to: '/club' },
  { label: 'Pravila American Cluba', to: '/club/pravila' },
  { label: 'Uvjeti prodaje', to: '/uvjeti-prodaje' },
  { label: 'Online plaćanje', to: '/online-placanje' },
  { label: 'Uvjeti korištenja', to: '/uvjeti-koristenja' },
  { label: 'Zaštita privatnosti', to: '/zastita-privatnosti' },
  { label: 'Politika kolačića', to: '/kolacici' }
]

const socials = [
  { icon: 'i-simple-icons-instagram', to: appConfig.links.instagram, label: 'Instagram' },
  { icon: 'i-simple-icons-facebook', to: appConfig.links.facebook, label: 'Facebook' },
  { icon: 'i-simple-icons-tiktok', to: appConfig.links.tikTok, label: 'TikTok' }
].filter(social => social.to)
</script>

<template>
  <footer class="mt-auto bg-brand-950 text-brand-100">
    <div class="h-1.5 bg-[linear-gradient(90deg,var(--color-americana-700)_0_33%,#fff_33%_66%,#1e3a6e_66%)]" />

    <UContainer class="max-w-7xl py-14">
      <div class="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div class="space-y-4">
          <NuxtLink to="/" aria-label="Naslovnica">
            <AppLogo light />
          </NuxtLink>
          <p class="text-sm leading-relaxed text-brand-200">
            Originalni američki slatkiši, grickalice i pića u srcu Zadra.
            Posjetite nas u City Galleriji ili naručite online.
          </p>
          <div v-if="socials.length" class="flex gap-1">
            <UButton
              v-for="social in socials"
              :key="social.label"
              :to="social.to"
              :icon="social.icon"
              :aria-label="social.label"
              target="_blank"
              rel="noopener"
              color="neutral"
              variant="ghost"
              class="text-brand-100 hover:bg-white/10 hover:text-white"
            />
          </div>
        </div>

        <div>
          <h2 class="mb-4 font-sans text-sm font-bold tracking-widest text-white uppercase">
            Trgovina
          </h2>
          <ul class="space-y-2.5 text-sm">
            <li>
              <NuxtLink to="/webshop" class="hover:text-white">Svi proizvodi</NuxtLink>
            </li>
            <li v-for="category in categoriesStore.categories" :key="category.id">
              <NuxtLink :to="categoryPath(category.name)" class="hover:text-white">
                {{ category.name }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div>
          <h2 class="mb-4 font-sans text-sm font-bold tracking-widest text-white uppercase">
            Informacije
          </h2>
          <ul class="space-y-2.5 text-sm">
            <li v-for="link in infoLinks" :key="link.to">
              <NuxtLink :to="link.to" class="hover:text-white">{{ link.label }}</NuxtLink>
            </li>
            <li>
              <a href="/api/cjenik.xml" target="_blank" rel="noopener" class="hover:text-white">
                Cjenik (XML)
              </a>
            </li>
          </ul>
        </div>

        <address class="space-y-3 text-sm not-italic">
          <h2 class="mb-4 font-sans text-sm font-bold tracking-widest text-white uppercase">
            Posjetite nas
          </h2>
          <p class="flex gap-3">
            <UIcon name="i-lucide-map-pin" class="mt-0.5 size-4 shrink-0 text-americana-400" />
            <span>
              {{ company.addressLine2 }}, {{ company.addressLine3 }}<br />
              {{ company.addressLine1 }}
            </span>
          </p>
          <p class="flex gap-3">
            <UIcon name="i-lucide-phone" class="mt-0.5 size-4 shrink-0 text-americana-400" />
            <a :href="`tel:${company.telephone.replace(/\s/g, '')}`" class="hover:text-white">
              {{ company.telephone }}
            </a>
          </p>
          <p class="flex gap-3">
            <UIcon name="i-lucide-mail" class="mt-0.5 size-4 shrink-0 text-americana-400" />
            <a :href="`mailto:${company.email}`" class="break-all hover:text-white">
              {{ company.email }}
            </a>
          </p>
          <p class="pt-2 text-xs text-brand-300">
            {{ company.title }} · OIB {{ company.OIB }}
          </p>
        </address>
      </div>
    </UContainer>

    <div class="border-t border-white/10">
      <UContainer
        class="flex max-w-7xl flex-col items-center justify-between gap-2 py-5 text-xs text-brand-300 sm:flex-row"
      >
        <p>© {{ copyright }} {{ company.title }}. Sva prava pridržana.</p>
        <a href="https://innova-tech.hr/" target="_blank" rel="noopener" class="hover:text-white">
          Izrada: Innovatech obrt za informatičke usluge
        </a>
      </UContainer>
    </div>
  </footer>
</template>
