<script setup lang="ts">
import type { NuxtError } from '#app'
import { hr } from '@nuxt/ui/locale'

const props = defineProps<{ error: NuxtError }>()

const is404 = computed(() => props.error.statusCode === 404)

useSeoMeta({
  title: is404.value ? 'Stranica nije pronađena' : 'Greška',
  robots: 'noindex, follow'
})
</script>

<template>
  <UApp :locale="hr">
    <NuxtLayout>
      <UContainer class="flex max-w-2xl flex-col items-center py-24 text-center">
        <p class="font-serif text-7xl font-semibold text-secondary sm:text-8xl">
          {{ error.statusCode }}
        </p>
        <h1 class="mt-4 text-3xl font-semibold text-highlighted sm:text-4xl">
          {{ is404 ? 'Ups! Ova stranica ne postoji.' : 'Ups! Nešto je pošlo po zlu.' }}
        </h1>
        <p class="mt-3 text-toned">
          {{
            is404
              ? 'Proizvod ili stranica možda je uklonjena ili premještena. Pogledajte našu ponudu ili potražite proizvod.'
              : 'Pokušajte ponovno za nekoliko trenutaka.'
          }}
        </p>
        <div class="mt-8 w-full max-w-md">
          <ShopSearchForm />
        </div>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <UButton size="lg" class="rounded-full" icon="i-lucide-store" @click="clearError({ redirect: '/webshop' })">
            Trgovina
          </UButton>
          <UButton size="lg" color="neutral" variant="outline" class="rounded-full bg-white" icon="i-lucide-house" @click="clearError({ redirect: '/' })">
            Naslovnica
          </UButton>
        </div>
      </UContainer>
    </NuxtLayout>
  </UApp>
</template>
