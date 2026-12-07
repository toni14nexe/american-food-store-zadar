<script setup lang="ts">
const agreement = useCookie<string | null>('cookie_agreement', {
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax'
})
const visible = computed(() => agreement.value !== '1')
</script>

<template>
  <Transition
    enter-from-class="translate-y-6 opacity-0"
    enter-active-class="transition duration-300"
    leave-to-class="translate-y-6 opacity-0"
    leave-active-class="transition duration-200"
  >
    <div
      v-if="visible"
      role="dialog"
      aria-label="Obavijest o kolačićima"
      class="safe-bottom fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-sm"
    >
      <UCard :ui="{ root: 'shadow-xl ring-default', body: 'p-5 sm:p-5' }">
        <div class="flex gap-3">
          <UIcon name="i-lucide-cookie" class="mt-0.5 size-6 shrink-0 text-primary" />
          <div class="space-y-3 text-sm">
            <p class="text-toned">
              Koristimo samo nužne kolačiće potrebne za rad stranice i košarice.
              <NuxtLink to="/kolacici" class="font-semibold text-primary underline underline-offset-2">
                Više informacija
              </NuxtLink>
            </p>
            <UButton label="Razumijem" size="sm" @click="agreement = '1'" />
          </div>
        </div>
      </UCard>
    </div>
  </Transition>
</template>
