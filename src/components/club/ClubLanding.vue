<script setup lang="ts">
import type { Reward } from '~/types/club'

const title = 'American Club – program vjernosti'
const description =
  'Učlanite se u American Club trgovine American Food Store Zadar: 100 bodova na poklon, 10 bodova za svaki potrošeni euro i nagrade poput slatkiša, Mystery Boxa i poklon bonova.'
useSeoMeta({ title, description, ogTitle: title, ogDescription: description })

const { data: rewards } = await useFetch<Reward[]>('/api/club/rewards', { key: 'club-rewards' })

const steps = [
  { icon: 'i-lucide-user-plus', title: 'Učlanite se besplatno', text: 'Registracija traje minutu, a na poklon dobivate 100 bodova.' },
  { icon: 'i-lucide-camera', title: 'Uslikajte račun', text: 'Nakon kupnje u trgovini uslikajte fiskalni račun. Svaki potrošeni euro donosi 10 bodova.' },
  { icon: 'i-lucide-gift', title: 'Uzmite nagradu', text: 'Odaberite nagradu i pokažite QR kupon na blagajni. To je sve!' }
]

const faq = [
  { label: 'Koliko vrijede bodovi?', content: 'Za svaki potrošeni euro dobivate 10 bodova. Tijekom akcija možete dobiti i dvostruke ili trostruke bodove te dodatne bonus bodove.' },
  { label: 'Koliko dugo vrijede bodovi?', content: 'Bodovi vrijede 12 mjeseci od dodjele. Pri iskorištavanju nagrade uvijek se najprije troše bodovi koji najranije ističu.' },
  { label: 'Kako se potvrđuje račun?', content: 'Uslikajte fiskalni račun u aplikaciji – podatke s QR koda na računu očitavamo automatski. Nakon kratke provjere bodovi se dodaju na vaš račun. Isti račun može se predati samo jednom.' },
  { label: 'Trebam li preuzeti aplikaciju?', content: 'Ne. American Club radi u pregledniku na mobitelu, a ikonu možete dodati na početni zaslon kao da je aplikacija.' },
  { label: 'Kako iskoristiti nagradu?', content: 'U katalogu odaberite nagradu i dobit ćete jednokratni QR kupon. Pokažite ga na blagajni – djelatnica ga potvrđuje, a bodovi se tada oduzimaju.' }
]

useSchemaOrg([
  defineWebPage({ '@type': ['WebPage', 'FAQPage'] }),
  ...faq.map(q => defineQuestion({ name: q.label, acceptedAnswerText: q.content }))
])
</script>

<template>
  <div>
    <section class="relative overflow-hidden bg-brand-900 text-white">
      <div class="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full bg-americana-700/30 blur-3xl" />
      <UContainer class="relative grid max-w-7xl gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <UBadge color="secondary" variant="solid" icon="i-lucide-star" class="rounded-full" label="Novo: program vjernosti" />
          <h1 class="mt-5 text-5xl font-semibold sm:text-6xl">
            American Club
          </h1>
          <p class="mt-5 max-w-xl text-lg text-brand-100">
            Skupljajte bodove pri svakoj kupnji u American Food Storeu Zadar i zamijenite ih za
            američke slatkiše, piće, Mystery Box ili poklon bonove.
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <UButton to="/club/registracija" size="xl" color="secondary" class="rounded-full" trailing-icon="i-lucide-arrow-right" label="Učlani se – 100 bodova na poklon" />
            <UButton to="/club/prijava" size="xl" color="neutral" variant="outline" class="rounded-full bg-transparent text-white ring-white/40 hover:bg-white/10" label="Prijava" />
          </div>
        </div>

        <div class="mx-auto w-full max-w-sm rotate-2 rounded-[2rem] bg-cream-50 p-5 text-default shadow-2xl ring-8 ring-white/10">
          <div class="rounded-3xl bg-brand-900 p-6 text-white">
            <p class="text-xs font-semibold tracking-widest text-brand-200 uppercase">Tvoji bodovi</p>
            <p class="font-serif text-6xl font-semibold">850</p>
            <p class="mt-4 text-sm text-brand-100">Još <b class="text-white">150</b> do: <b class="text-white">Mystery Box</b></p>
            <div class="mt-2 h-2 rounded-full bg-white/15"><div class="h-full w-[85%] rounded-full bg-americana-500" /></div>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div class="rounded-2xl bg-white p-4 ring ring-default">
              <UIcon name="i-lucide-camera" class="size-6 text-primary" />
              <p class="mt-2 font-semibold">Uslikaj račun</p>
              <p class="text-muted">1 € = 10 bodova</p>
            </div>
            <div class="rounded-2xl bg-americana-700 p-4 text-white">
              <UIcon name="i-lucide-sparkles" class="size-6" />
              <p class="mt-2 font-semibold">Akcija</p>
              <p class="text-americana-100">Dvostruki bodovi</p>
            </div>
          </div>
        </div>
      </UContainer>
    </section>

    <UContainer class="max-w-7xl py-16 sm:py-20">
      <p class="text-sm font-bold tracking-widest text-secondary uppercase">Kako funkcionira</p>
      <h2 class="mt-2 text-3xl font-semibold text-highlighted sm:text-4xl">Tri koraka do nagrade</h2>
      <ol class="mt-10 grid gap-6 md:grid-cols-3">
        <li v-for="(step, index) in steps" :key="step.title" class="relative rounded-3xl bg-white p-7 ring ring-default">
          <span class="absolute top-6 right-6 font-serif text-5xl font-semibold text-brand-100">{{ index + 1 }}</span>
          <span class="flex size-12 items-center justify-center rounded-2xl bg-primary text-inverted">
            <UIcon :name="step.icon" class="size-6" />
          </span>
          <h3 class="mt-5 text-xl font-semibold text-highlighted">{{ step.title }}</h3>
          <p class="mt-2 text-toned">{{ step.text }}</p>
        </li>
      </ol>
    </UContainer>

    <section v-if="rewards?.length" class="bg-muted py-16 sm:py-20">
      <UContainer class="max-w-7xl">
        <p class="text-sm font-bold tracking-widest text-secondary uppercase">Nagrade</p>
        <h2 class="mt-2 text-3xl font-semibold text-highlighted sm:text-4xl">Što možete osvojiti</h2>
        <div class="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          <ClubRewardCard v-for="reward in rewards" :key="reward.id" :reward="reward" />
        </div>
      </UContainer>
    </section>

    <UContainer class="grid max-w-7xl gap-12 py-16 sm:py-20 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <p class="text-sm font-bold tracking-widest text-secondary uppercase">Pitanja</p>
        <h2 class="mt-2 text-3xl font-semibold text-highlighted sm:text-4xl">Sve o American Clubu</h2>
        <p class="mt-4 text-toned">
          Članstvo je besplatno. Detaljna pravila pročitajte u
          <NuxtLink to="/club/pravila" class="font-semibold text-primary underline">pravilima programa</NuxtLink>.
        </p>
        <UButton to="/club/registracija" size="lg" class="mt-6 rounded-full" trailing-icon="i-lucide-arrow-right" label="Učlani se" />
      </div>
      <UAccordion :items="faq" :ui="{ trigger: 'text-base font-semibold', body: 'text-toned' }" />
    </UContainer>
  </div>
</template>
