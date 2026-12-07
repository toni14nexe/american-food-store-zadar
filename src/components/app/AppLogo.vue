<script setup lang="ts">
withDefaults(defineProps<{ compact?: boolean; light?: boolean }>(), {
  compact: false,
  light: false
})
</script>

<template>
  <span class="flex items-center gap-3">
    <img
      src="/favicon.svg"
      alt="American Food Store Zadar logo"
      width="44"
      height="44"
      class="size-10 shrink-0 sm:size-11"
    />
    <span v-if="!compact" class="flex flex-col leading-none">
      <span
        class="font-serif text-lg font-semibold sm:text-xl"
        :class="light ? 'text-white' : 'text-highlighted'"
      >
        American Food Store
      </span>
      <span
        class="mt-1 font-serif text-xs italic sm:text-sm"
        :class="light ? 'text-brand-200' : 'text-muted'"
      >
        Zadar · City Galleria
      </span>
    </span>
  </span>
</template>
