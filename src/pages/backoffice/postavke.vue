<script setup lang="ts">
import type { FormError } from '@nuxt/ui'

definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Postavke · Backoffice' })

const { $axios } = useNuxtApp()
const toast = useToast()
const saving = ref(false)
const state = reactive({ password: '', passwordConfirmation: '' })

function validate(s: typeof state): FormError[] {
  const errors: FormError[] = []
  if (!validatePassword(s.password))
    errors.push({ name: 'password', message: 'Najmanje 8 znakova: mala i velika slova, broj i poseban znak' })
  if (s.password !== s.passwordConfirmation)
    errors.push({ name: 'passwordConfirmation', message: 'Lozinke se ne podudaraju' })
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    await $axios.put('/users/user', { password: state.password })
    toast.add({ title: 'Lozinka je promijenjena', color: 'success', icon: 'i-lucide-check' })
    Object.assign(state, { password: '', passwordConfirmation: '' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UDashboardPanel id="settings">
    <template #header>
      <UDashboardNavbar title="Postavke" icon="i-lucide-settings">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UPageCard
        title="Promjena lozinke"
        description="Lozinka za prijavu u backoffice."
        variant="outline"
        class="max-w-xl bg-white"
      >
        <UForm :state="state" :validate="validate" class="space-y-4" @submit="onSubmit">
          <UFormField label="Nova lozinka" name="password">
            <UInput v-model="state.password" type="password" autocomplete="new-password" class="w-full" />
          </UFormField>
          <UFormField label="Potvrda lozinke" name="passwordConfirmation">
            <UInput v-model="state.passwordConfirmation" type="password" autocomplete="new-password" class="w-full" />
          </UFormField>
          <UButton type="submit" :loading="saving" label="Promijeni lozinku" />
        </UForm>
      </UPageCard>
    </template>
  </UDashboardPanel>
</template>
