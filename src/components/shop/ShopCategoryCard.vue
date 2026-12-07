<script setup lang="ts">
import type { ProductCategory } from '~/types/webshop'

defineProps<{ category: ProductCategory }>()
</script>

<template>
  <NuxtLink
    :to="categoryPath(category.name)"
    class="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-brand-900 ring ring-default"
  >
    <img
      v-if="category.image"
      :src="cldImage(category.image, 640)"
      :alt="`${category.name} – američki proizvodi`"
      width="640"
      height="480"
      loading="lazy"
      decoding="async"
      class="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"
    />
    <div
      class="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/35 to-transparent"
    />
    <div class="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
      <h3 class="text-lg font-semibold text-white sm:text-2xl">
        {{ category.name }}
      </h3>
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:bg-secondary"
      >
        <UIcon name="i-lucide-arrow-up-right" class="size-5" />
      </span>
    </div>
  </NuxtLink>
</template>
