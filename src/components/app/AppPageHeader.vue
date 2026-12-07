<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'

defineProps<{
  title: string
  description?: string
  eyebrow?: string
  breadcrumbs?: BreadcrumbItem[]
}>()
</script>

<template>
  <section class="bg-stripes border-b border-default">
    <UContainer class="max-w-7xl py-10 sm:py-14">
      <AppBreadcrumbs v-if="breadcrumbs?.length" :items="breadcrumbs" class="mb-5" />
      <p v-if="eyebrow" class="text-sm font-bold tracking-widest text-secondary uppercase">
        {{ eyebrow }}
      </p>
      <h1 class="mt-1 text-3xl font-semibold text-highlighted sm:text-5xl">
        {{ title }}
      </h1>
      <p v-if="description" class="mt-4 max-w-2xl text-base leading-relaxed text-toned sm:text-lg">
        {{ description }}
      </p>
      <slot />
    </UContainer>
  </section>
</template>
