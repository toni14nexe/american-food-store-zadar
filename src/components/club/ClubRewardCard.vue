<script setup lang="ts">
import type { Reward } from '~/types/club'

const props = defineProps<{ reward: Reward; spendable?: number | null; compact?: boolean }>()
defineEmits<{ redeem: [Reward] }>()

const missing = computed(() =>
  props.spendable === null || props.spendable === undefined ? null : Math.max(0, props.reward.points - props.spendable)
)
</script>

<template>
  <article class="group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring ring-default">
    <div class="relative aspect-[4/3] overflow-hidden bg-brand-50">
      <img
        v-if="reward.image"
        :src="cldImage(reward.image, 480)"
        :alt="reward.title"
        loading="lazy"
        class="size-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div v-else class="flex size-full items-center justify-center bg-stripes">
        <UIcon name="i-lucide-gift" class="size-12 text-brand-300" />
      </div>
      <span class="absolute top-3 left-3 rounded-full bg-brand-900/90 px-3 py-1 text-sm font-bold text-white backdrop-blur">
        {{ formatPoints(reward.points) }} bodova
      </span>
    </div>
    <div class="flex flex-1 flex-col p-4">
      <h3 class="font-serif text-lg leading-snug font-semibold text-highlighted">{{ reward.title }}</h3>
      <p v-if="reward.description && !compact" class="mt-1 text-sm text-muted">{{ reward.description }}</p>
      <div v-if="missing !== null" class="mt-auto pt-4">
        <UButton
          v-if="missing === 0"
          block
          icon="i-lucide-ticket"
          label="Iskoristi"
          class="rounded-full"
          @click="$emit('redeem', reward)"
        />
        <div v-else class="space-y-1.5">
          <UProgress :model-value="Math.round(((reward.points - missing) / reward.points) * 100)" size="sm" />
          <p class="text-xs text-muted">Nedostaje još {{ formatPoints(missing) }} bodova</p>
        </div>
      </div>
    </div>
  </article>
</template>
