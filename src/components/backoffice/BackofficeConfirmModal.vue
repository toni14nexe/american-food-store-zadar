<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })

withDefaults(
  defineProps<{
    title: string
    description?: string
    confirmLabel?: string
    color?: 'error' | 'primary'
    loading?: boolean
  }>(),
  { confirmLabel: 'Potvrdi', color: 'primary', loading: false }
)
const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <UModal v-model:open="open" :title="title" :description="description" :ui="{ footer: 'justify-end' }">
    <template #footer>
      <UButton color="neutral" variant="ghost" label="Odustani" @click="open = false" />
      <UButton :color="color" :label="confirmLabel" :loading="loading" @click="emit('confirm')" />
    </template>
  </UModal>
</template>
