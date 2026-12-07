<script setup lang="ts">
// Installing from the club opens the club, not the shop's home page.
useHead({ link: [{ key: 'manifest', rel: 'manifest', href: '/club.webmanifest' }] })
const route = useRoute()
const { me, refresh } = useClub()

useSeoMeta({ robots: 'noindex, nofollow' })
useHead({ bodyAttrs: { class: 'bg-cream-100' } })

// Refresh the dashboard data on every club navigation (points change at the
// till, receipts get approved…); cheap and keeps all tabs in sync.
onMounted(() => refresh().catch(() => {}))
watch(() => route.path, () => refresh().catch(() => {}))

const tabs = [
  { label: 'Početna', icon: 'i-lucide-house', to: '/club' },
  { label: 'Nagrade', icon: 'i-lucide-gift', to: '/club/nagrade' },
  { label: 'Uslikaj', icon: 'i-lucide-camera', to: '/club/uslikaj', primary: true },
  { label: 'Računi', icon: 'i-lucide-receipt-text', to: '/club/racuni' },
  { label: 'Profil', icon: 'i-lucide-user-round', to: '/club/profil' }
]
const isActive = (to: string) => (to === '/club' ? route.path === '/club' : route.path.startsWith(to))
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <header class="sticky top-0 z-40 border-b border-default bg-default/90 backdrop-blur-md">
      <div class="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4">
        <NuxtLink to="/club" class="flex min-w-0 items-center gap-2.5">
          <img src="/favicon.svg" alt="" class="size-9 shrink-0" />
          <span class="leading-tight">
            <span class="block font-serif text-lg font-semibold text-highlighted">American Club</span>
            <span class="block text-xs text-muted">American Food Store Zadar</span>
          </span>
        </NuxtLink>

        <nav class="mx-auto hidden items-center gap-1 md:flex" aria-label="American Club">
          <UButton
            v-for="tab in tabs"
            :key="tab.to"
            :to="tab.to"
            :icon="tab.icon"
            :label="tab.label"
            :color="isActive(tab.to) ? 'primary' : 'neutral'"
            :variant="isActive(tab.to) ? 'soft' : 'ghost'"
            class="rounded-full"
          />
        </nav>

        <div class="ms-auto flex items-center gap-1 md:ms-0">
          <UButton to="/" icon="i-lucide-store" color="neutral" variant="ghost" aria-label="Webshop" class="hidden sm:inline-flex" />
          <UButton to="/club/obavijesti" color="neutral" variant="ghost" aria-label="Obavijesti">
            <UChip
              :text="me?.unreadNotifications"
              :show="!!me?.unreadNotifications"
              color="secondary"
              size="3xl"
              inset
            >
              <UIcon name="i-lucide-bell" class="size-5" />
            </UChip>
          </UButton>
        </div>
      </div>
    </header>

    <main class="mx-auto w-full max-w-5xl flex-1 px-4 pt-5 pb-28 md:pb-12">
      <slot />
    </main>

    <!-- Mobile tab bar -->
    <nav
      class="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-default bg-default/95 backdrop-blur-md md:hidden"
      aria-label="American Club"
    >
      <ul class="mx-auto grid max-w-md grid-cols-5 items-end px-2">
        <li v-for="tab in tabs" :key="tab.to">
          <NuxtLink
            :to="tab.to"
            class="flex flex-col items-center gap-0.5 pt-2 pb-2 text-[11px] font-semibold"
            :class="isActive(tab.to) ? 'text-primary' : 'text-muted'"
            :aria-current="isActive(tab.to) ? 'page' : undefined"
          >
            <span
              v-if="tab.primary"
              class="-mt-7 mb-0.5 flex size-14 items-center justify-center rounded-full bg-primary text-inverted shadow-lg ring-4 ring-default"
            >
              <UIcon :name="tab.icon" class="size-6" />
            </span>
            <UIcon v-else :name="tab.icon" class="size-6" />
            {{ tab.label }}
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <ClientOnly>
      <ClubInstallPrompt />
    </ClientOnly>
  </div>
</template>
