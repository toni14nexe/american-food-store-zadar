<script setup lang="ts">
import type { ClubMe } from '~/types/club'

const props = defineProps<{ me: ClubMe | null }>()

const progress = computed(() => {
  const next = props.me?.nextReward
  if (!next) return 100
  return Math.min(100, Math.round((props.me!.balance.spendable / next.points) * 100))
})
</script>

<template>
  <section class="relative overflow-hidden rounded-3xl bg-brand-900 p-6 text-white shadow-xl sm:p-8">
    <div class="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-americana-700/30 blur-2xl" />
    <div class="pointer-events-none absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,var(--color-americana-700)_0_33%,white_33%_66%,#1e3a6e_66%)]" />

    <p class="text-sm font-semibold tracking-widest text-brand-200 uppercase">Tvoji bodovi</p>
    <p class="mt-1 font-serif text-6xl font-semibold tabular-nums sm:text-7xl">
      <template v-if="me">{{ formatPoints(me.balance.spendable) }}</template>
      <USkeleton v-else class="h-16 w-40 bg-white/15" />
    </p>

    <div v-if="me?.balance.reserved" class="mt-1 text-sm text-brand-200">
      + {{ formatPoints(me.balance.reserved) }} rezervirano u aktivnim kuponima
    </div>

    <div v-if="me?.nextReward" class="mt-6">
      <div class="mb-2 flex items-end justify-between gap-3 text-sm">
        <span class="text-brand-100">
          Još <b class="text-white">{{ formatPoints(me.nextReward.points - me.balance.spendable) }}</b> do:
          <b class="text-white">{{ me.nextReward.title }}</b>
        </span>
        <span class="shrink-0 text-brand-200">{{ progress }}%</span>
      </div>
      <div class="h-2.5 overflow-hidden rounded-full bg-white/15">
        <div class="h-full rounded-full bg-americana-500 transition-[width] duration-700" :style="{ width: `${progress}%` }" />
      </div>
    </div>
    <p v-else-if="me" class="mt-6 text-sm text-brand-100">
      🎉 Imate dovoljno bodova za sve nagrade!
    </p>

    <p v-if="me?.balance.expiringSoon" class="mt-4 flex items-center gap-2 text-sm text-amber-200">
      <UIcon name="i-lucide-hourglass" class="size-4" />
      {{ formatPoints(me.balance.expiringSoon) }} bodova ističe u sljedećih 30 dana
    </p>
  </section>
</template>
