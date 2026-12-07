<script setup lang="ts">
import type { ClubNotification } from '~/types/club'

definePageMeta({ layout: 'club', middleware: 'club' })
useSeoMeta({ title: 'Obavijesti · American Club' })

const { $axios } = useNuxtApp()
const items = ref<ClubNotification[] | null>(null)
onMounted(async () => {
  items.value = (await $axios.get<ClubNotification[]>('/club/notifications')).data
  await $axios.post('/club/notifications/seen')
  useClub().refresh().catch(() => {})
})
</script>

<template>
  <div class="mx-auto max-w-2xl space-y-6">
    <h1 class="font-serif text-3xl font-semibold text-highlighted">Obavijesti</h1>
    <div v-if="!items" class="space-y-3"><USkeleton v-for="n in 3" :key="n" class="h-20 rounded-2xl" /></div>
    <UEmpty v-else-if="!items.length" icon="i-lucide-bell" title="Nema obavijesti" />
    <ul v-else class="space-y-3">
      <li v-for="n in items" :key="n.id" class="rounded-2xl bg-white p-4 ring ring-default" :class="{ 'ring-2 ring-primary/40': n.unread }">
        <div class="flex items-start gap-3">
          <span v-if="n.unread" class="mt-2 size-2 shrink-0 rounded-full bg-secondary" />
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-highlighted">{{ n.title }}</p>
            <p class="mt-1 text-sm whitespace-pre-line text-toned">{{ n.body }}</p>
            <p class="mt-2 text-xs text-muted">{{ formatISOToDatetime(n.createdAt) }}</p>
          </div>
          <UButton v-if="n.link" :to="n.link" icon="i-lucide-arrow-right" color="neutral" variant="ghost" aria-label="Otvori" />
        </div>
      </li>
    </ul>
  </div>
</template>
