<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'

const props = defineProps<{ items: BreadcrumbItem[] }>()

const allItems = computed<BreadcrumbItem[]>(() => [
  { label: 'Naslovnica', icon: 'i-lucide-house', to: '/' },
  ...props.items
])

useSchemaOrg(
  defineBreadcrumb({
    itemListElement: allItems.value.map(crumb => ({
      name: crumb.label,
      item: typeof crumb.to === 'string' ? crumb.to : undefined
    }))
  })
)
</script>

<template>
  <UBreadcrumb
    :items="allItems"
    :ui="{ list: 'flex-wrap', linkLabel: 'max-w-56 truncate' }"
  />
</template>
