<script setup lang="ts">
import type { Reward } from '~/types/club'

definePageMeta({ layout: 'club', middleware: 'club' })
useSeoMeta({ title: 'Nagrade · American Club' })

const { me } = useClub()
const { data: rewards, status } = useFetch<Reward[]>('/api/club/rewards', { key: 'club-rewards', lazy: true })
const filter = ref<'all' | 'available'>('all')
const shown = computed(() =>
  filter.value === 'available'
    ? (rewards.value ?? []).filter(r => r.points <= (me.value?.balance.spendable ?? 0))
    : (rewards.value ?? [])
)
const selected = ref<Reward | null>(null)
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="font-serif text-3xl font-semibold text-highlighted">Nagrade</h1>
        <p class="mt-1 text-toned">
          Imate <b class="text-primary">{{ formatPoints(me?.balance.spendable ?? 0) }} bodova</b> za potrošiti.
        </p>
      </div>
      <UTabs
        v-model="filter"
        :items="[{ label: 'Sve', value: 'all' }, { label: 'Dostupne meni', value: 'available' }]"
        :content="false"
        size="sm"
      />
    </div>

    <div v-if="status === 'pending' && !rewards" class="grid grid-cols-2 gap-3 md:grid-cols-3">
      <USkeleton v-for="n in 6" :key="n" class="aspect-[3/4] rounded-2xl" />
    </div>
    <UEmpty
      v-else-if="!shown.length"
      icon="i-lucide-gift"
      title="Još nemate dovoljno bodova"
      description="Uslikajte račun nakon kupnje i bodovi stižu."
      :actions="[{ label: 'Uslikaj račun', to: '/club/uslikaj', icon: 'i-lucide-camera' }]"
    />
    <div v-else class="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
      <ClubRewardCard
        v-for="reward in shown"
        :key="reward.id"
        :reward="reward"
        :spendable="me?.balance.spendable ?? 0"
        @redeem="selected = $event"
      />
    </div>

    <ClubRedeemModal v-model:reward="selected" />
  </div>
</template>
