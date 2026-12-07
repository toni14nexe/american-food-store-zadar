<script setup lang="ts">
const categoriesStore = useCategoriesStore()
await callOnce('categories', () => categoriesStore.load())
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <AppHeader />
    <main class="flex-1">
      <slot />
    </main>
    <AppFooter />
    <ClientOnly>
      <AppCookieBanner />
    </ClientOnly>
  </div>
</template>
