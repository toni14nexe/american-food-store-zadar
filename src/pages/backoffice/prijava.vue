<script setup lang="ts">
import type { FormError } from '@nuxt/ui'

definePageMeta({ layout: false })
useSeoMeta({ title: 'Backoffice prijava', robots: 'noindex, nofollow' })

const { $axios } = useNuxtApp()
const userStore = useUserStore()
const loading = ref(false)
const state = reactive({ email: '', password: '' })
const showPassword = ref(false)

if (userStore.isAdminLogged) await navigateTo('/backoffice/proizvodi')
else if (userStore.isStaffLogged) await navigateTo('/backoffice/blagajna')

function validate(s: typeof state): FormError[] {
  const errors: FormError[] = []
  if (!validateEmail(s.email.trim())) errors.push({ name: 'email', message: 'Unesite ispravnu email adresu' })
  if (!s.password) errors.push({ name: 'password', message: 'Unesite lozinku' })
  return errors
}

async function onSubmit() {
  loading.value = true
  try {
    const { data } = await $axios.post('/auth/login', { ...state, email: state.email.trim() })
    if (data.role !== 'admin' && data.role !== 'staff') {
      useToast().add({ title: 'Nemate pristup backofficeu', color: 'error' })
      return
    }
    userStore.setSession(data)
    if (data.role === 'staff') return navigateTo('/backoffice/blagajna')
    await navigateTo('/backoffice/proizvodi')
  } catch (error) {
    console.error('API Error:', error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="bg-stripes flex min-h-dvh items-center justify-center p-4">
    <UCard class="w-full max-w-sm" :ui="{ root: 'bg-white shadow-xl', body: 'p-6 sm:p-8' }">
      <div class="mb-6 flex flex-col items-center text-center">
        <img src="/favicon.svg" alt="American Food Store Zadar" class="size-16" />
        <h1 class="mt-4 text-2xl font-semibold text-highlighted">Backoffice</h1>
        <p class="text-sm text-muted">Prijavite se za upravljanje trgovinom</p>
      </div>
      <UForm :state="state" :validate="validate" class="space-y-4" @submit="onSubmit">
        <UFormField label="Email" name="email">
          <UInput v-model="state.email" type="email" autocomplete="username" icon="i-lucide-mail" size="lg" class="w-full" />
        </UFormField>
        <UFormField label="Lozinka" name="password">
          <UInput
            v-model="state.password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            icon="i-lucide-lock"
            size="lg"
            class="w-full"
          >
            <template #trailing>
              <UButton
                color="neutral"
                variant="link"
                size="sm"
                :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                :aria-label="showPassword ? 'Sakrij lozinku' : 'Prikaži lozinku'"
                @click="showPassword = !showPassword"
              />
            </template>
          </UInput>
        </UFormField>
        <UButton type="submit" size="lg" block :loading="loading">Prijava</UButton>
      </UForm>
    </UCard>
  </div>
</template>
