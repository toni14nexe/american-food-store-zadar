<script setup lang="ts">
definePageMeta({ layout: 'club', middleware: 'club' })
useSeoMeta({ title: 'Profil · American Club' })

const { me, refresh } = useClub()
const { $axios } = useNuxtApp()
const userStore = useUserStore()
const toast = useToast()
const saving = ref(false)
const deleteOpen = ref(false)
const form = reactive({ firstname: '', lastname: '', mobile: '', birthday: '', marketingConsent: false })

watch(me, value => {
  if (!value) return
  const p = value.profile
  Object.assign(form, {
    firstname: p.firstname ?? '',
    lastname: p.lastname ?? '',
    mobile: p.mobile ?? '',
    birthday: p.birthday ? p.birthday.slice(0, 10) : '',
    marketingConsent: p.marketingConsent
  })
}, { immediate: true })

async function save() {
  saving.value = true
  try {
    await $axios.put('/club/me', { ...form, birthday: me.value?.profile.birthday ? undefined : form.birthday || undefined })
    await refresh()
    toast.add({ title: 'Profil je spremljen', color: 'success', icon: 'i-lucide-check' })
  } finally {
    saving.value = false
  }
}

function logout() {
  userStore.logout()
  me.value = null
  navigateTo('/club')
}

async function deleteAccount() {
  await $axios.delete('/club/me')
  logout()
}
</script>

<template>
  <div class="mx-auto max-w-xl space-y-6">
    <h1 class="font-serif text-3xl font-semibold text-highlighted">Profil</h1>

    <UCard :ui="{ root: 'bg-white' }">
      <p class="mb-4 text-sm text-muted">{{ me?.profile.email }}</p>
      <div class="grid gap-4 sm:grid-cols-2">
        <UFormField label="Ime"><UInput v-model="form.firstname" class="w-full" /></UFormField>
        <UFormField label="Prezime"><UInput v-model="form.lastname" class="w-full" /></UFormField>
        <UFormField label="Mobitel"><UInput v-model="form.mobile" type="tel" class="w-full" /></UFormField>
        <UFormField label="Datum rođenja" :help="me?.profile.birthday ? 'Za ispravak se javite u trgovini.' : 'Može se upisati samo jednom.'">
          <UInput v-model="form.birthday" type="date" :disabled="!!me?.profile.birthday" class="w-full" />
        </UFormField>
      </div>
      <USwitch v-model="form.marketingConsent" class="mt-5" label="Emailom primam obavijesti o akcijama i novim proizvodima" />
      <UButton class="mt-5 rounded-full" :loading="saving" label="Spremi" @click="save" />
    </UCard>

    <div class="flex flex-col gap-2">
      <UButton to="/club/pravila" color="neutral" variant="outline" icon="i-lucide-scroll-text" label="Pravila programa" class="rounded-full" />
      <UButton color="neutral" variant="outline" icon="i-lucide-log-out" label="Odjava" class="rounded-full" @click="logout" />
      <UButton color="error" variant="ghost" icon="i-lucide-trash-2" label="Izbriši članstvo" @click="deleteOpen = true" />
    </div>

    <UModal v-model:open="deleteOpen" title="Izbrisati članstvo?" description="Svi bodovi i kuponi trajno se gube, a osobni podaci brišu.">
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton color="neutral" variant="ghost" label="Odustani" @click="deleteOpen = false" />
          <UButton color="error" label="Izbriši" @click="deleteAccount" />
        </div>
      </template>
    </UModal>
  </div>
</template>
