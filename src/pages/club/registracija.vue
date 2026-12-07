<script setup lang="ts">
import type { FormError } from '@nuxt/ui'

useSeoMeta({
  title: 'Učlanite se u American Club',
  description: 'Besplatno članstvo u programu vjernosti American Food Store Zadar – 100 bodova na poklon.'
})
const { $axios } = useNuxtApp()
if (useUserStore().isLoggedIn) await navigateTo('/club')

const state = reactive({
  firstname: '',
  lastname: '',
  email: '',
  password: '',
  birthday: '',
  acceptTerms: false,
  marketingConsent: false
})
const loading = ref(false)
const done = ref(false)
const maxBirthday = new Date().toISOString().slice(0, 10)

function validate(s: typeof state): FormError[] {
  const errors: FormError[] = []
  if (!s.firstname.trim()) errors.push({ name: 'firstname', message: 'Unesite ime' })
  if (!s.lastname.trim()) errors.push({ name: 'lastname', message: 'Unesite prezime' })
  if (!validateEmail(s.email.trim())) errors.push({ name: 'email', message: 'Unesite ispravnu email adresu' })
  if (!validatePassword(s.password))
    errors.push({ name: 'password', message: 'Najmanje 8 znakova: veliko i malo slovo, broj i poseban znak' })
  if (!s.acceptTerms) errors.push({ name: 'acceptTerms', message: 'Potrebno je prihvatiti pravila programa' })
  return errors
}

async function onSubmit() {
  loading.value = true
  try {
    await $axios.post('/club/register', { ...state, email: state.email.trim(), birthday: state.birthday || null })
    done.value = true
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <ClubAuthCard
    :title="done ? 'Provjerite email' : 'Učlanite se'"
    :description="done ? undefined : 'Besplatno – i odmah 100 bodova na poklon'"
  >
    <div v-if="done" class="space-y-4 text-center">
      <span class="mx-auto flex size-16 items-center justify-center rounded-full bg-success/10 text-success">
        <UIcon name="i-lucide-mail-check" class="size-8" />
      </span>
      <p class="text-toned">
        Poslali smo link za potvrdu na <b>{{ state.email }}</b>. Otvorite ga i vaših
        100 poklon bodova čeka vas u aplikaciji.
      </p>
      <p class="text-sm text-muted">Ne vidite email? Provjerite mapu neželjene pošte.</p>
    </div>

    <UForm v-else :state="state" :validate="validate" class="space-y-4" @submit="onSubmit">
      <div class="grid grid-cols-2 gap-3">
        <UFormField label="Ime" name="firstname">
          <UInput v-model="state.firstname" autocomplete="given-name" size="lg" class="w-full" />
        </UFormField>
        <UFormField label="Prezime" name="lastname">
          <UInput v-model="state.lastname" autocomplete="family-name" size="lg" class="w-full" />
        </UFormField>
      </div>
      <UFormField label="Email" name="email">
        <UInput v-model="state.email" type="email" autocomplete="email" size="lg" class="w-full" />
      </UFormField>
      <UFormField label="Lozinka" name="password" help="Najmanje 8 znakova: veliko i malo slovo, broj i poseban znak">
        <UInput v-model="state.password" type="password" autocomplete="new-password" size="lg" class="w-full" />
      </UFormField>
      <UFormField label="Datum rođenja" name="birthday" hint="Neobavezno" help="Za rođendanski poklon. Kasnije se ne može mijenjati.">
        <UInput v-model="state.birthday" type="date" :max="maxBirthday" size="lg" class="w-full" />
      </UFormField>

      <UFormField name="acceptTerms">
        <UCheckbox v-model="state.acceptTerms">
          <template #label>
            Prihvaćam <NuxtLink to="/club/pravila" target="_blank" class="text-primary underline">pravila programa</NuxtLink>
            i upoznat/a sam sa <NuxtLink to="/zastita-privatnosti" target="_blank" class="text-primary underline">zaštitom privatnosti</NuxtLink>.
          </template>
        </UCheckbox>
      </UFormField>
      <UCheckbox
        v-model="state.marketingConsent"
        label="Želim emailom primati obavijesti o akcijama i novim proizvodima"
        description="Neobavezno; možete se odjaviti u bilo kojem trenutku."
      />

      <UButton type="submit" block size="lg" class="rounded-full" :loading="loading" label="Učlani se" />
    </UForm>
    <p v-if="!done" class="mt-6 text-center text-sm text-muted">
      Već ste član? <NuxtLink to="/club/prijava" class="font-semibold text-primary">Prijava</NuxtLink>
    </p>
  </ClubAuthCard>
</template>
