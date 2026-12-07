<script setup lang="ts">
useSeoMeta({ title: 'Potvrda emaila', robots: 'noindex, nofollow' })
const route = useRoute()
const { $axios } = useNuxtApp()
const userStore = useUserStore()
const state = ref<'loading' | 'done' | 'error'>('loading')
const bonus = ref(0)

onMounted(async () => {
  try {
    const { data } = await $axios.put('/auth/account-verification', { token: route.query.token })
    bonus.value = data.signupBonus ?? 0
    if (data.token) userStore.setSession(data)
    state.value = 'done'
  } catch {
    state.value = 'error'
  }
})
</script>

<template>
  <ClubAuthCard :title="state === 'error' ? 'Link nije valjan' : 'Dobrodošli u American Club!'">
    <div class="space-y-5 text-center">
      <UIcon v-if="state === 'loading'" name="i-lucide-loader-circle" class="mx-auto size-10 animate-spin text-primary" />
      <template v-else-if="state === 'done'">
        <p class="font-serif text-6xl font-semibold text-primary">+{{ bonus }}</p>
        <p class="text-toned">Email je potvrđen, a poklon bodovi su na vašem računu. 🎉</p>
        <UButton to="/club" size="lg" block class="rounded-full" trailing-icon="i-lucide-arrow-right" label="Otvori American Club" />
      </template>
      <template v-else>
        <p class="text-toned">Link je istekao ili je već iskorišten. Pokušajte se prijaviti – ako email nije potvrđen, ponudit ćemo slanje novog linka.</p>
        <UButton to="/club/prijava" size="lg" block class="rounded-full" label="Prijava" />
      </template>
    </div>
  </ClubAuthCard>
</template>
