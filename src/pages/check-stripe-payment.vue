<script setup lang="ts">
useSeoMeta({ title: 'Provjera plaćanja', robots: 'noindex, nofollow' })

const { $axios } = useNuxtApp()
const route = useRoute()
const cart = useCartStore()
const toast = useToast()
// 'unpaid': Stripe did not take the money; 'error': paid (or unknown) but the
// order could not be saved, so the buyer must not simply retry.
const failed = ref<'unpaid' | 'error' | null>(null)

onMounted(async () => {
  const sessionId = route.query.session_id
  if (typeof sessionId !== 'string') return navigateTo('/kosarica')

  try {
    // The server checks the payment with Stripe and creates the order from it.
    const { data: order } = await $axios.post('/order', { sessionId })
    cart.clear()
    localStorage.removeItem('dbForm') // left over from the previous checkout
    toast.add({
      title: 'Plaćanje uspješno!',
      description: 'Narudžba je zaprimljena, potvrdu smo poslali na vaš email.',
      color: 'success',
      icon: 'i-lucide-party-popper'
    })
    await navigateTo(`/narudzba/${order.id}`, { replace: true })
  } catch (error) {
    console.error('Payment check error:', error)
    const status = (error as any)?.response?.status
    if (status === 402) {
      failed.value = 'unpaid'
      setTimeout(() => navigateTo('/kosarica'), 5000)
    } else {
      failed.value = 'error'
    }
  }
})
</script>

<template>
  <UContainer class="flex max-w-xl flex-col items-center py-24 text-center">
    <template v-if="failed === 'error'">
      <span class="flex size-20 items-center justify-center rounded-full bg-warning/10 text-warning">
        <UIcon name="i-lucide-triangle-alert" class="size-10" />
      </span>
      <h1 class="mt-6 text-3xl font-semibold text-highlighted">Narudžbu nismo uspjeli potvrditi</h1>
      <p class="mt-2 text-toned">
        Ako je iznos naplaćen, narudžba nije izgubljena. Molimo vas javite nam se
        i navedite email s kojim ste platili, a mi ćemo je provjeriti.
      </p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <UButton to="/kontakt" class="rounded-full">Kontaktirajte nas</UButton>
        <UButton color="neutral" variant="outline" class="rounded-full" @click="reloadNuxtApp()">Pokušaj ponovno</UButton>
      </div>
    </template>
    <template v-else-if="failed === 'unpaid'">
      <span class="flex size-20 items-center justify-center rounded-full bg-error/10 text-error">
        <UIcon name="i-lucide-circle-x" class="size-10" />
      </span>
      <h1 class="mt-6 text-3xl font-semibold text-highlighted">Plaćanje nije uspjelo</h1>
      <p class="mt-2 text-toned">
        Iznos nije naplaćen. Vraćamo vas u košaricu kako biste pokušali ponovno.
      </p>
      <UButton to="/kosarica" class="mt-6 rounded-full">Natrag u košaricu</UButton>
    </template>
    <template v-else>
      <UIcon name="i-lucide-loader-circle" class="size-14 animate-spin text-primary" />
      <h1 class="mt-6 text-3xl font-semibold text-highlighted">Provjeravamo plaćanje…</h1>
      <p class="mt-2 text-toned">Molimo ne zatvarajte ovu stranicu.</p>
    </template>
  </UContainer>
</template>
