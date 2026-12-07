<script setup lang="ts">
// Offers to add American Club to the home screen. Android/desktop Chrome get
// the native prompt; iPhone users get short instructions (Safari has no API).
const DISMISS_KEY = 'club-install-dismissed'
const deferred = ref<any>(null)
const isIos = ref(false)
const visible = ref(false)

onMounted(() => {
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone
  if (standalone || localStorage.getItem(DISMISS_KEY)) return

  isIos.value = /iphone|ipad|ipod/i.test(navigator.userAgent)
  if (isIos.value) visible.value = true
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    deferred.value = event
    visible.value = true
  })
})

function dismiss() {
  visible.value = false
  localStorage.setItem(DISMISS_KEY, '1')
}

async function install() {
  deferred.value?.prompt()
  await deferred.value?.userChoice
  dismiss()
}
</script>

<template>
  <Transition
    enter-from-class="translate-y-4 opacity-0"
    enter-active-class="transition duration-300"
    leave-to-class="translate-y-4 opacity-0"
    leave-active-class="transition duration-200"
  >
    <div
      v-if="visible"
      class="fixed inset-x-3 bottom-24 z-50 mx-auto max-w-md rounded-2xl bg-brand-900 p-4 text-white shadow-2xl md:bottom-6"
      role="dialog"
      aria-label="Dodaj American Club na početni zaslon"
    >
      <div class="flex gap-3">
        <img src="/web-app-manifest-192x192.png" alt="" class="size-12 shrink-0 rounded-xl" />
        <div class="min-w-0 flex-1">
          <p class="font-semibold">Dodajte American Club na mobitel</p>
          <p v-if="isIos" class="mt-1 text-sm text-white/80">
            Dodirnite <UIcon name="i-lucide-share" class="inline size-4 align-[-3px]" /> Dijeli, zatim
            „Dodaj na početni zaslon”.
          </p>
          <p v-else class="mt-1 text-sm text-white/80">Bodovi i kuponi uvijek pri ruci, bez preuzimanja iz trgovine aplikacija.</p>
        </div>
        <UButton icon="i-lucide-x" color="neutral" variant="link" class="-me-2 -mt-2 text-white/70" aria-label="Zatvori" @click="dismiss" />
      </div>
      <UButton v-if="!isIos" block color="neutral" class="mt-3 rounded-full" label="Dodaj na početni zaslon" icon="i-lucide-download" @click="install" />
    </div>
  </Transition>
</template>
