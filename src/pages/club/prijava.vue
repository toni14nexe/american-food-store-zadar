<script setup lang="ts">
import type { FormError } from '@nuxt/ui'

useSeoMeta({ title: 'Prijava u American Club', robots: 'noindex, follow' })
const route = useRoute()
const { $axios } = useNuxtApp()
const userStore = useUserStore()
const state = reactive({ email: '', password: '' })
const loading = ref(false)
const unverified = ref(false)

const redirect = computed(() => {
  const target = String(route.query.redirect || '/club')
  return target.startsWith('/club') ? target : '/club'
})
if (userStore.isLoggedIn) await navigateTo(redirect.value)

function validate(s: typeof state): FormError[] {
  const errors: FormError[] = []
  if (!validateEmail(s.email.trim())) errors.push({ name: 'email', message: 'Unesite ispravnu email adresu' })
  if (!s.password) errors.push({ name: 'password', message: 'Unesite lozinku' })
  return errors
}

async function onSubmit() {
  loading.value = true
  unverified.value = false
  try {
    const { data } = await $axios.post('/auth/login', { ...state, email: state.email.trim() })
    userStore.setSession(data)
    await navigateTo(data.role === 'staff' ? '/backoffice/blagajna' : redirect.value)
  } catch (error: any) {
    if (error?.response?.data?.message === 'Account is not verified yet') unverified.value = true
  } finally {
    loading.value = false
  }
}

async function resend() {
  await $axios.put('/auth/resend-verification', { email: state.email.trim() })
  useToast().add({ title: 'Poslali smo novi link', description: 'Provjerite email (i mapu neželjene pošte).', color: 'success' })
}
</script>

<template>
  <ClubAuthCard title="Prijava" description="Prijavite se i pogledajte svoje bodove">
    <UForm :state="state" :validate="validate" class="space-y-4" @submit="onSubmit">
      <UFormField label="Email" name="email">
        <UInput v-model="state.email" type="email" autocomplete="email" size="lg" class="w-full" />
      </UFormField>
      <UFormField label="Lozinka" name="password">
        <UInput v-model="state.password" type="password" autocomplete="current-password" size="lg" class="w-full" />
        <template #hint>
          <NuxtLink to="/club/zaboravljena-lozinka" class="text-primary">Zaboravili ste lozinku?</NuxtLink>
        </template>
      </UFormField>

      <UAlert
        v-if="unverified"
        color="warning"
        variant="subtle"
        icon="i-lucide-mail-warning"
        title="Email još nije potvrđen"
        description="Otvorite link koji smo vam poslali emailom."
        :actions="[{ label: 'Pošalji ponovno', color: 'warning', variant: 'outline', onClick: resend }]"
      />

      <UButton type="submit" block size="lg" class="rounded-full" :loading="loading" label="Prijava" />
    </UForm>
    <p class="mt-6 text-center text-sm text-muted">
      Niste član?
      <NuxtLink to="/club/registracija" class="font-semibold text-primary">Učlanite se i dobijte 100 bodova</NuxtLink>
    </p>
  </ClubAuthCard>
</template>
