<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div class="bg-stripes px-4 py-12 sm:py-16">
    <div class="mx-auto max-w-md rounded-3xl bg-white p-6 shadow-xl ring ring-default sm:p-8">
      <div class="mb-6 text-center">
        <img src="/favicon.svg" alt="" class="mx-auto size-14" />
        <p class="mt-3 text-xs font-bold tracking-widest text-secondary uppercase">American Club</p>
        <h1 class="mt-1 text-2xl font-semibold text-highlighted">{{ title }}</h1>
        <p v-if="description" class="mt-1 text-sm text-muted">{{ description }}</p>
      </div>
      <slot />
    </div>
    <slot name="after" />
  </div>
</template>
