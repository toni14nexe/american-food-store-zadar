<script setup lang="ts">
import type { FormError } from '@nuxt/ui'
import appConfig from '~/appConfig.json'

const company = appConfig.companyData
const { $axios } = useNuxtApp()
const toast = useToast()
const sending = ref(false)

const state = reactive({ fullname: '', email: '', message: '' })

function validate(s: typeof state): FormError[] {
  const errors: FormError[] = []
  if (s.fullname.length > 100) errors.push({ name: 'fullname', message: 'Najviše 100 znakova' })
  if (!s.email.trim()) errors.push({ name: 'email', message: 'Unesite email adresu' })
  else if (!validateEmail(s.email.trim())) errors.push({ name: 'email', message: 'Neispravna email adresa' })
  if (s.message.trim().length < 10) errors.push({ name: 'message', message: 'Poruka treba imati barem 10 znakova' })
  if (s.message.length > 10000) errors.push({ name: 'message', message: 'Najviše 10.000 znakova' })
  return errors
}

async function onSubmit() {
  sending.value = true
  try {
    await $axios.post('/contact/email', { ...state, email: state.email.trim() })
    toast.add({
      title: 'Poruka je poslana',
      description: 'Javit ćemo vam se u najkraćem mogućem roku.',
      color: 'success',
      icon: 'i-lucide-send'
    })
    Object.assign(state, { fullname: '', email: '', message: '' })
  } catch (error) {
    console.error('API Error:', error)
  } finally {
    sending.value = false
  }
}

const contacts = [
  {
    icon: 'i-lucide-map-pin',
    title: 'Adresa trgovine',
    lines: [`${company.addressLine2}, ${company.addressLine3}`, `${company.addressLine1.replace(', Zadar', '')}, ${company.postalCode} Zadar`],
    href: appConfig.googleMapUrl,
    action: 'Upute do trgovine'
  },
  {
    icon: 'i-lucide-phone',
    title: 'Telefon',
    lines: [company.telephone],
    href: `tel:${company.telephone.replace(/\s/g, '')}`,
    action: 'Nazovite nas'
  },
  {
    icon: 'i-lucide-mail',
    title: 'Email',
    lines: [company.email],
    href: `mailto:${company.email}`,
    action: 'Pošaljite email'
  }
]

const description =
  'Kontaktirajte American Food Store Zadar – trgovina američkih proizvoda u City Galleriji. Adresa, telefon, email i kontakt obrazac.'

useSeoMeta({
  title: 'Kontakt i lokacija trgovine',
  description,
  ogDescription: description
})

useSchemaOrg([defineWebPage({ '@type': 'ContactPage' })])
</script>

<template>
  <div>
    <AppPageHeader
      eyebrow="Kontakt"
      title="Javite nam se"
      description="Imate pitanje o proizvodu, narudžbi ili želite da nabavimo nešto posebno? Pišite nam ili svratite u trgovinu."
      :breadcrumbs="[{ label: 'Kontakt', to: '/kontakt' }]"
    />

    <UContainer class="grid max-w-7xl gap-8 py-12 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
      <div class="space-y-4">
        <a
          v-for="contact in contacts"
          :key="contact.title"
          :href="contact.href"
          :target="contact.href.startsWith('http') ? '_blank' : undefined"
          rel="noopener"
          class="group flex gap-4 rounded-2xl bg-white p-5 ring ring-default transition hover:ring-primary"
        >
          <span class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UIcon :name="contact.icon" class="size-6" />
          </span>
          <span class="min-w-0">
            <span class="block text-sm font-bold text-highlighted">{{ contact.title }}</span>
            <span v-for="line in contact.lines" :key="line" class="block break-words text-toned">{{ line }}</span>
            <span class="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary">
              {{ contact.action }}
              <UIcon name="i-lucide-arrow-right" class="size-4 transition group-hover:translate-x-0.5" />
            </span>
          </span>
        </a>

        <div class="overflow-hidden rounded-2xl ring ring-default">
          <AppMapEmbed />
        </div>

        <p class="text-xs text-muted">
          {{ company.title }} · OIB {{ company.OIB }} · IBAN {{ company.IBAN }} ({{ company.bank }})
        </p>
      </div>

      <UCard :ui="{ root: 'bg-white', body: 'p-6 sm:p-8' }">
        <h2 class="text-2xl font-semibold text-highlighted">Pošaljite poruku</h2>
        <p class="mt-1 mb-6 text-sm text-muted">Odgovaramo u najkraćem mogućem roku.</p>
        <UForm :state="state" :validate="validate" class="space-y-5" @submit="onSubmit">
          <UFormField label="Ime i prezime" name="fullname">
            <UInput v-model="state.fullname" autocomplete="name" placeholder="Ana Anić" size="lg" class="w-full" />
          </UFormField>
          <UFormField label="Email" name="email" required>
            <UInput v-model="state.email" type="email" autocomplete="email" placeholder="ana.anic@email.com" size="lg" class="w-full" />
          </UFormField>
          <UFormField label="Poruka" name="message" required>
            <UTextarea v-model="state.message" :rows="6" autoresize placeholder="Kako vam možemo pomoći?" size="lg" class="w-full" />
          </UFormField>
          <UButton type="submit" size="xl" :loading="sending" icon="i-lucide-send" class="rounded-full px-8">
            Pošalji poruku
          </UButton>
        </UForm>
      </UCard>
    </UContainer>
  </div>
</template>
