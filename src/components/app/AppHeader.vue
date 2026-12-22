<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const route = useRoute()
const cart = useCartStore()
const categoriesStore = useCategoriesStore()
const searchOpen = ref(false)

// Desktop: plain links. Categories are browsed from the shop sidebar.
const items = computed<NavigationMenuItem[]>(() => [
  { label: 'Naslovnica', to: '/', exact: true },
  { label: 'Trgovina', to: '/webshop', active: route.path.startsWith('/webshop') },
  { label: 'American Club', to: '/club', active: route.path.startsWith('/club') },
  { label: 'O nama', to: '/o-nama' },
  { label: 'Kontakt', to: '/kontakt' }
])

// Mobile menu keeps a collapsible category list under "Trgovina".
const mobileItems = computed<NavigationMenuItem[]>(() =>
  items.value.map(item =>
    item.to === '/webshop'
      ? {
          ...item,
          defaultOpen: false,
          children: [
            { label: 'Svi proizvodi', icon: 'i-lucide-store', to: '/webshop' },
            ...categoriesStore.categories.map(category => ({
              label: category.name,
              icon: 'i-lucide-tag',
              to: categoryPath(category.name)
            }))
          ]
        }
      : item
  )
)
</script>

<template>
  <AppDiscountBanner />
  <div class="bg-brand-900 px-4 py-2 text-center text-xs font-medium text-brand-100 sm:text-sm">
    <span class="hidden sm:inline">
      <UIcon name="i-lucide-map-pin" class="me-1 inline size-3.5 align-[-2px]" />
      City Galleria Zadar, 2. kat
      <span class="mx-2 text-brand-400">•</span>
    </span>
    <UIcon name="i-lucide-truck" class="me-1 inline size-3.5 align-[-2px]" />
    <strong class="text-white">Besplatna dostava</strong> u krugu 10 km od Zadra
    <span class="mx-1.5 hidden text-brand-400 sm:inline">•</span>
    <br class="sm:hidden" />
    <span class="whitespace-nowrap">iznad {{ FREE_SHIPPING_FROM }} € besplatno za cijelu Hrvatsku</span>
  </div>

  <UHeader
    to="/"
    title="American Food Store Zadar"
    :ui="{
      root: 'bg-default/85 backdrop-blur-md border-b border-default',
      container: 'max-w-7xl'
    }"
  >
    <template #title>
      <AppLogo />
    </template>

    <UNavigationMenu
      :items="items"
      variant="link"
      :ui="{ link: 'text-[15px] font-semibold' }"
    />

    <template #right>
      <UTooltip text="American Club – moji bodovi">
        <UButton
          to="/club"
          icon="i-lucide-user"
          color="neutral"
          variant="ghost"
          aria-label="American Club"
          class="hidden sm:inline-flex"
        />
      </UTooltip>
      <UTooltip text="Pretraži">
        <UButton
          icon="i-lucide-search"
          color="neutral"
          variant="ghost"
          aria-label="Pretraži proizvode"
          @click="searchOpen = true"
        />
      </UTooltip>

      <UButton
        to="/kosarica"
        color="primary"
        variant="solid"
        class="rounded-full"
        aria-label="Košarica"
      >
        <UChip
          :text="cart.count > 99 ? '99+' : cart.count"
          :show="cart.hydrated && cart.count > 0"
          color="secondary"
          size="3xl"
          inset
        >
          <UIcon name="i-lucide-shopping-bag" class="size-5" />
        </UChip>
        <span class="hidden sm:inline">Košarica</span>
      </UButton>
    </template>

    <template #body>
      <div class="mb-6">
        <ShopSearchForm size="lg" />
      </div>
      <UNavigationMenu
        :items="mobileItems"
        orientation="vertical"
        class="-mx-2.5"
        :ui="{ link: 'text-base py-2.5' }"
      />
      <USeparator class="my-6" />
      <UButton
        to="/kontakt"
        icon="i-lucide-phone"
        label="Javite nam se"
        color="neutral"
        variant="subtle"
        block
      />
    </template>
  </UHeader>

  <UModal
    v-model:open="searchOpen"
    title="Pretraživanje"
    description="Pronađite svoje omiljene američke proizvode"
    :ui="{ content: 'sm:max-w-xl' }"
  >
    <template #body>
      <ShopSearchForm size="xl" autofocus @submitted="searchOpen = false" />
    </template>
  </UModal>
</template>
