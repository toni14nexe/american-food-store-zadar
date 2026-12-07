<script setup lang="ts">
const props = defineProps<{
  title: string
  description: string
  path: string
  updated?: string
}>()

useSeoMeta({
  title: props.title,
  description: props.description,
  ogDescription: props.description
})
</script>

<template>
  <div>
    <AppPageHeader
      eyebrow="Informacije"
      :title="title"
      :breadcrumbs="[{ label: title, to: path }]"
    />
    <UContainer class="max-w-3xl py-12 sm:py-16">
      <article class="rich-text rounded-3xl bg-white p-6 ring ring-default sm:p-10">
        <slot />
        <p v-if="updated" class="mt-10 text-sm text-muted">Zadnje ažurirano: {{ updated }}</p>
      </article>
    </UContainer>
  </div>
</template>
