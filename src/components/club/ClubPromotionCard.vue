<script setup lang="ts">
import type { Promotion } from '~/types/club'

const props = defineProps<{ promotion: Promotion }>()
const now = Date.now()
const upcoming = computed(() => new Date(props.promotion.startsAt).getTime() > now)
const icon = computed(() =>
  props.promotion.kind === 'multiplier' ? 'i-lucide-sparkles' : props.promotion.kind === 'bonus' ? 'i-lucide-badge-plus' : 'i-lucide-megaphone'
)
const dateRange = computed(() => {
  const fmt = (d: string) => new Date(d).toLocaleDateString('hr-HR', { day: 'numeric', month: 'numeric' })
  return `${fmt(props.promotion.startsAt)} – ${fmt(props.promotion.endsAt)}`
})
</script>

<template>
  <article class="relative flex gap-4 overflow-hidden rounded-2xl bg-americana-700 p-5 text-white">
    <div class="pointer-events-none absolute -right-6 -bottom-10 size-32 rounded-full bg-white/10" />
    <span class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
      <UIcon :name="icon" class="size-6" />
    </span>
    <div class="min-w-0">
      <p class="text-xs font-bold tracking-widest text-americana-100 uppercase">
        {{ upcoming ? 'Uskoro' : 'Akcija' }} · {{ dateRange }}
      </p>
      <h3 class="mt-0.5 font-serif text-lg font-semibold">{{ promotion.title }}</h3>
      <p v-if="promotionSummary(promotion)" class="mt-0.5 text-sm font-semibold text-americana-50">
        {{ promotionSummary(promotion) }}
      </p>
      <p v-if="promotion.description" class="mt-1 text-sm text-americana-100">{{ promotion.description }}</p>
    </div>
  </article>
</template>
