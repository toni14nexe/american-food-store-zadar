<script setup lang="ts">
useSeoMeta({ title: 'Zaboravljena lozinka', robots: 'noindex, nofollow' })
const { $axios } = useNuxtApp()
const email = ref('')
const loading = ref(false)
const sent = ref(false)

async function onSubmit() {
  if (!validateEmail(email.value.trim())) return
  loading.value = true
  try {
    await $axios.put('/auth/forget-password', { email: email.value.trim() })
    sent.value = true
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <ClubAuthCard title="Zaboravljena lozinka" description="Poslat ćemo vam link za novu lozinku">
    <p v-if="sent" class="text-center text-toned">
      Ako postoji račun s adresom <b>{{ email }}</b>, upravo smo poslali link za promjenu lozinke.
    </p>
    <UForm v-else :state="{ email }" class="space-y-4" @submit="onSubmit">
      <UFormField label="Email" name="email">
        <UInput v-model="email" type="email" autocomplete="email" size="lg" class="w-full" />
      </UFormField>
      <UButton type="submit" block size="lg" class="rounded-full" :loading="loading" :disabled="!validateEmail(email.trim())" label="Pošalji link" />
    </UForm>
    <p class="mt-6 text-center text-sm"><NuxtLink to="/club/prijava" class="text-primary">Natrag na prijavu</NuxtLink></p>
  </ClubAuthCard>
</template>
