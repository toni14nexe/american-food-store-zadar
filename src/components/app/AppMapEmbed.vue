<script setup lang="ts">
import appConfig from '~/appConfig.json'

// Google Maps sets its own cookies, so the map is only loaded after the
// visitor asks for it. Until then nothing is requested from Google.
defineProps<{ dark?: boolean }>()
const loaded = ref(false)
</script>

<template>
  <iframe
    v-if="loaded"
    title="Lokacija American Food Store Zadar na karti"
    :src="appConfig.googleMapSrc"
    class="h-72 w-full border-0"
    referrerpolicy="no-referrer-when-downgrade"
    allowfullscreen
  />
  <div
    v-else
    class="flex h-72 w-full flex-col items-center justify-center gap-4 bg-stripes p-6 text-center"
    :class="dark ? 'bg-white/5 text-white/80' : 'bg-elevated text-toned'"
  >
    <UIcon name="i-lucide-map-pinned" class="size-10" :class="dark ? 'text-americana-300' : 'text-primary'" />
    <p class="max-w-xs text-sm">
      Polačišće 2, Zadar – City Galleria (stari dio), 2. kat.
      Karta se učitava s Google Mapsa, koji pritom može postaviti svoje kolačiće.
    </p>
    <div class="flex flex-wrap justify-center gap-2">
      <UButton
        icon="i-lucide-map"
        label="Prikaži kartu"
        :color="dark ? 'neutral' : 'primary'"
        class="rounded-full"
        @click="loaded = true"
      />
      <UButton
        :to="appConfig.googleMapUrl"
        target="_blank"
        rel="noopener"
        icon="i-lucide-external-link"
        label="Otvori u Google Maps"
        color="neutral"
        variant="outline"
        class="rounded-full"
        :class="dark ? 'text-white ring-white/30 hover:bg-white/10' : ''"
      />
    </div>
  </div>
</template>
