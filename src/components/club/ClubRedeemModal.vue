<script setup lang="ts">
import type { Reward } from '~/types/club'

// Confirms turning a reward into a coupon, then opens the coupon's QR code.
const reward = defineModel<Reward | null>('reward', { required: true })
const { me } = useClub()
const { $axios } = useNuxtApp()
const loading = ref(false)

const open = computed({
  get: () => !!reward.value,
  set: value => { if (!value) reward.value = null }
})

async function confirm() {
  if (!reward.value) return
  loading.value = true
  try {
    const { data } = await $axios.post('/club/coupons', { rewardId: reward.value.id })
    reward.value = null
    await navigateTo(`/club/kuponi/${data.id}`)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UModal v-model:open="open" :title="reward?.title" description="Iskoristite nagradu u trgovini">
    <template #body>
      <div v-if="reward" class="space-y-4">
        <img v-if="reward.image" :src="cldImage(reward.image, 640)" alt="" class="aspect-video w-full rounded-xl object-cover" />
        <p v-if="reward.description" class="text-toned">{{ reward.description }}</p>
        <div class="rounded-xl bg-muted p-4 text-sm">
          <p class="flex justify-between"><span class="text-muted">Nagrada</span><b>{{ formatPoints(reward.points) }} bodova</b></p>
          <p class="mt-1 flex justify-between"><span class="text-muted">Nakon iskorištavanja ostaje</span><b>{{ formatPoints((me?.balance.spendable ?? 0) - reward.points) }} bodova</b></p>
        </div>
        <p class="text-sm text-muted">
          Dobit ćete jednokratni QR kupon. Pokažite ga na blagajni – bodovi se oduzimaju tek
          kada djelatnica potvrdi kupon. Dok ga ne iskoristite, možete ga i otkazati.
        </p>
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" label="Odustani" @click="reward = null" />
        <UButton icon="i-lucide-ticket" label="Uzmi kupon" :loading="loading" class="rounded-full" @click="confirm" />
      </div>
    </template>
  </UModal>
</template>
