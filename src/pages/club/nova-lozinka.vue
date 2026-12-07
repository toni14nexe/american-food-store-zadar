<script setup lang="ts">
import type { FormError } from '@nuxt/ui'

useSeoMeta({ title: 'Nova lozinka', robots: 'noindex, nofollow' })
const route = useRoute()
const { $axios } = useNuxtApp()
const state = reactive({ password: '', confirm: '' })
const loading = ref(false)
const done = ref(false)

function validate(s: typeof state): FormError[] {
  const errors: FormError[] = []
  if (!validatePassword(s.password))
    errors.push({ name: 'password', message: 'Najmanje 8 znakova: veliko i malo slovo, broj i poseban znak' })
  if (s.password !== s.confirm) errors.push({ name: 'confirm', message: 'Lozinke se ne podudaraju' })
  return errors
}

async function onSubmit() {
  loading.value = true
  try {
    await $axios.put('/auth/reset-password', { forgetPassHash: route.query.token, password: state.password })
    done.value = true
  } catch {
    useToast().add({ title: 'Link nije valjan ili je već iskorišten', color: 'error' })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <ClubAuthCard title="Nova lozinka">
    <div v-if="done" class="space-y-4 text-center">
      <p class="text-toned">Lozinka je promijenjena.</p>
      <UButton to="/club/prijava" block size="lg" class="rounded-full" label="Prijava" />
    </div>
    <UForm v-else :state="state" :validate="validate" class="space-y-4" @submit="onSubmit">
      <UFormField label="Nova lozinka" name="password">
        <UInput v-model="state.password" type="password" autocomplete="new-password" size="lg" class="w-full" />
      </UFormField>
      <UFormField label="Ponovite lozinku" name="confirm">
        <UInput v-model="state.confirm" type="password" autocomplete="new-password" size="lg" class="w-full" />
      </UFormField>
      <UButton type="submit" block size="lg" class="rounded-full" :loading="loading" label="Spremi lozinku" />
    </UForm>
  </ClubAuthCard>
</template>
