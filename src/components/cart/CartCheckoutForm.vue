<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

const emit = defineEmits<{ back: [] }>()

type CheckoutForm = {
  buyerFullname: string
  buyerEmail: string
  buyerNumber: string
  buyerAddress: string
  buyerPlace: string
  buyerZipCode: string
  buyerCountry: string
  description: string
  shipping: string
  payment: string
}

import appConfig from '~/appConfig.json'

const PAYMENT = appConfig.checkout.payments

const { $axios } = useNuxtApp()
const userStore = useUserStore()
const { data: clubSettings } = useFetch<{ pointsPerEuro: number }>('/api/club/settings', {
  key: 'club-settings',
  server: false,
  lazy: true
})
// Base points only; club promotions can add more when the order is paid.
const clubPoints = computed(() => Math.floor(cart.payable * (clubSettings.value?.pointsPerEuro ?? 10)))
const cart = useCartStore()
const toast = useToast()
const submitting = ref(false)

const state = reactive<CheckoutForm>({
  buyerFullname: '',
  buyerEmail: '',
  buyerNumber: '',
  buyerAddress: '',
  buyerPlace: '',
  buyerZipCode: '',
  buyerCountry: 'Hrvatska',
  description: '',
  shipping: '',
  payment: ''
})

const selectedShipping = computed(() => SHIPPING_OPTIONS.find(o => o.value === state.shipping))
const shippingPrice = computed(() =>
  selectedShipping.value ? shippingCost(selectedShipping.value, cart.payable) : 0
)

// Options limited to some postal codes (local delivery) can be picked only
// once the address matches; paid options show when they become free.
const shippingItems = computed(() =>
  SHIPPING_OPTIONS.map(option => {
    const available = shippingAvailableFor(option, state.buyerZipCode)
    const free = option.price > 0 && shippingCost(option, cart.payable) === 0
    return {
      value: option.value,
      label: option.label,
      disabled: !available,
      description: !available
        ? `Samo za poštanske brojeve ${option.zipCodes.join(', ')}`
        : free
          ? `Besplatno – narudžba iznad ${formatPrice(FREE_SHIPPING_FROM)}`
          : option.description
    }
  })
)

watch(shippingItems, items => {
  if (items.find(item => item.value === state.shipping)?.disabled) state.shipping = ''
})
const grandTotal = computed(() =>
  Number((cart.payable + shippingPrice.value).toFixed(2))
)

const paymentOptions = computed(() => [
  {
    value: PAYMENT.card,
    label: 'Karticom – jednokratno',
    description: 'Visa, Mastercard, Maestro… putem sigurnog Stripe plaćanja'
  },
  ...(selectedShipping.value?.allowsCash
    ? [{ value: PAYMENT.cash, label: 'Pouzećem', description: 'Plaćanje pri preuzimanju u trgovini' }]
    : [])
])

watch(
  () => state.shipping,
  () => {
    if (!paymentOptions.value.some(o => o.value === state.payment)) state.payment = ''
  }
)

function validate(s: Partial<CheckoutForm>): FormError[] {
  const errors: FormError[] = []
  const need = (name: keyof CheckoutForm, message: string) => {
    if (!String(s[name] ?? '').trim()) errors.push({ name, message })
    return !!String(s[name] ?? '').trim()
  }
  if (need('buyerFullname', 'Unesite ime i prezime') && !validateFullname(s.buyerFullname!))
    errors.push({ name: 'buyerFullname', message: 'Unesite ime i prezime (npr. Ana Anić)' })
  if (need('buyerEmail', 'Unesite email') && !validateEmail(s.buyerEmail!.trim()))
    errors.push({ name: 'buyerEmail', message: 'Unesite ispravnu email adresu' })
  if (need('buyerNumber', 'Unesite broj mobitela') && !validateMobileNumber(s.buyerNumber!))
    errors.push({ name: 'buyerNumber', message: 'Unesite ispravan broj mobitela' })
  if (need('buyerAddress', 'Unesite adresu') && !validateAddress(s.buyerAddress!))
    errors.push({ name: 'buyerAddress', message: 'Unesite ispravnu adresu' })
  if (need('buyerPlace', 'Unesite mjesto') && s.buyerPlace!.trim().length < 2)
    errors.push({ name: 'buyerPlace', message: 'Unesite ispravno mjesto' })
  if (need('buyerZipCode', 'Unesite poštanski broj') && !validateZipCode(s.buyerZipCode!))
    errors.push({ name: 'buyerZipCode', message: 'Unesite ispravan poštanski broj' })
  if (need('buyerCountry', 'Unesite državu') && !validateCountry(s.buyerCountry!))
    errors.push({ name: 'buyerCountry', message: 'Unesite ispravan naziv države' })
  if ((s.description ?? '').length > 300)
    errors.push({ name: 'description', message: 'Najviše 300 znakova' })
  need('shipping', 'Odaberite način dostave')
  need('payment', 'Odaberite način plaćanja')
  return errors
}

// Only ids and quantities are sent: the server prices the order itself.
function orderPayload() {
  const { shipping, payment, ...buyer } = state
  return {
    shipping,
    buyer: { ...buyer, buyerEmail: buyer.buyerEmail.trim() },
    items: cart.items.map(item => ({ id: item.id, quantity: item.quantity })),
    // Only sent while the cart reaches the code's minimum, as shown above.
    discountCode: cart.discountAmount ? cart.discount?.code : undefined
  }
}

// A code saved earlier (or from the site banner) may have expired or been
// used up since: check it again before the buyer sees the totals.
onMounted(async () => {
  const saved = cart.discount
  if (!saved) return
  try {
    // Being under the code's minimum is not an error here: the discount field
    // says how much is missing, and the code applies once the cart reaches it.
    const total = Math.max(cart.total, saved.minAmount ?? 0)
    const { data } = await $axios.post('/discount/check', { code: saved.code, total })
    cart.setDiscount(data)
  } catch {
    cart.setDiscount(null) // expired or used up; the axios plugin has said why
  }
})

async function onSubmit(_event: FormSubmitEvent<CheckoutForm>) {
  if (cart.isEmpty) return
  submitting.value = true
  try {
    if (state.payment === PAYMENT.cash) {
      const { data } = await $axios.post('/order', orderPayload())
      cart.clear()
      toast.add({
        title: 'Narudžba je zaprimljena!',
        description: 'Potvrdu smo poslali na vaš email.',
        color: 'success',
        icon: 'i-lucide-party-popper'
      })
      await navigateTo(`/narudzba/${data.id}`)
    } else {
      const { data } = await $axios.post('/checkout', orderPayload())
      window.location.href = data.url
    }
  } catch (error) {
    console.error('Checkout error:', error)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UForm
    :state="state"
    :validate="validate"
    :validate-on="['blur', 'change']"
    class="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start"
    @submit="onSubmit"
  >
    <div class="space-y-8">
      <UCard>
        <template #header>
          <h2 class="flex items-center gap-2 text-xl font-semibold text-highlighted">
            <UIcon name="i-lucide-user-round" class="size-5 text-primary" />
            Podaci kupca
          </h2>
        </template>
        <div class="grid gap-5 sm:grid-cols-2">
          <UFormField label="Ime i prezime" name="buyerFullname" required>
            <UInput v-model="state.buyerFullname" autocomplete="name" placeholder="Ana Anić" class="w-full" />
          </UFormField>
          <UFormField label="Email" name="buyerEmail" required>
            <UInput v-model="state.buyerEmail" type="email" autocomplete="email" placeholder="ana.anic@email.com" class="w-full" />
          </UFormField>
          <UFormField label="Broj mobitela" name="buyerNumber" required hint="Za obavijest o dostavi">
            <UInput v-model="state.buyerNumber" type="tel" autocomplete="tel" placeholder="+385 91 234 5678" class="w-full" />
          </UFormField>
          <UFormField label="Adresa" name="buyerAddress" required>
            <UInput v-model="state.buyerAddress" autocomplete="street-address" placeholder="Ulica i kućni broj" class="w-full" />
          </UFormField>
          <UFormField label="Mjesto" name="buyerPlace" required>
            <UInput v-model="state.buyerPlace" autocomplete="address-level2" placeholder="Zadar" class="w-full" />
          </UFormField>
          <div class="grid grid-cols-2 gap-5">
            <UFormField label="Poštanski broj" name="buyerZipCode" required>
              <UInput v-model="state.buyerZipCode" autocomplete="postal-code" inputmode="numeric" placeholder="23000" class="w-full" />
            </UFormField>
            <UFormField label="Država" name="buyerCountry" required>
              <UInput v-model="state.buyerCountry" autocomplete="country-name" class="w-full" />
            </UFormField>
          </div>
          <UFormField label="Napomena" name="description" class="sm:col-span-2" :hint="`${state.description.length}/300`">
            <UTextarea v-model="state.description" :rows="3" autoresize placeholder="Npr. željeni BoxNow paketomat…" class="w-full" />
          </UFormField>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h2 class="flex items-center gap-2 text-xl font-semibold text-highlighted">
            <UIcon name="i-lucide-truck" class="size-5 text-primary" />
            Dostava
          </h2>
        </template>
        <UFormField name="shipping">
          <URadioGroup v-model="state.shipping" :items="shippingItems" variant="card" class="w-full" :ui="{ fieldset: 'grid gap-3 sm:grid-cols-2' }" />
        </UFormField>
        <p v-if="cart.payable < FREE_SHIPPING_FROM && selectedShipping?.price !== 0" class="mt-3 text-sm text-muted">
          Dodajte još {{ formatPrice(FREE_SHIPPING_FROM - cart.payable) }} za besplatnu dostavu diljem Hrvatske.
        </p>
      </UCard>

      <UCard>
        <template #header>
          <h2 class="flex items-center gap-2 text-xl font-semibold text-highlighted">
            <UIcon name="i-lucide-credit-card" class="size-5 text-primary" />
            Plaćanje
          </h2>
        </template>
        <UFormField name="payment">
          <URadioGroup
            v-model="state.payment"
            :items="paymentOptions"
            variant="card"
            :disabled="!state.shipping"
            class="w-full"
            :ui="{ fieldset: 'grid gap-3 sm:grid-cols-2' }"
          />
        </UFormField>
        <p v-if="!state.shipping" class="mt-3 text-sm text-muted">
          Najprije odaberite način dostave.
        </p>
      </UCard>
    </div>

    <UCard class="lg:sticky lg:top-24" :ui="{ root: 'bg-white' }">
      <template #header>
        <h2 class="text-xl font-semibold text-highlighted">Vaša narudžba</h2>
      </template>
      <CartItems readonly />
      <USeparator class="my-5" />
      <CartDiscountField class="mb-4" />
      <dl class="space-y-2 text-sm">
        <div class="flex justify-between">
          <dt class="text-muted">Proizvodi</dt>
          <dd class="font-semibold">{{ formatPrice(cart.total) }}</dd>
        </div>
        <div v-if="cart.discountAmount" class="flex justify-between">
          <dt class="text-muted">Popust {{ cart.discount?.percent }}% ({{ cart.discount?.code }})</dt>
          <dd class="font-semibold text-success">−{{ formatPrice(cart.discountAmount) }}</dd>
        </div>
        <div class="flex justify-between">
          <dt class="text-muted">Dostava</dt>
          <dd class="font-semibold">
            {{ state.shipping ? formatPrice(shippingPrice) : '—' }}
          </dd>
        </div>
        <div class="flex justify-between border-t border-default pt-3 text-base">
          <dt class="font-bold text-highlighted">Ukupno</dt>
          <dd class="text-xl font-bold text-highlighted">{{ formatPrice(grandTotal) }}</dd>
        </div>
      </dl>
      <div class="mt-5 flex gap-3 rounded-xl bg-secondary/10 p-3 text-sm">
        <UIcon name="i-lucide-star" class="mt-0.5 size-4 shrink-0 text-secondary" />
        <p v-if="userStore.isLoggedIn" class="text-toned">
          Kao član <strong>American Cluba</strong> za ovu narudžbu dobivate
          <strong class="text-highlighted">{{ clubPoints }} bodova</strong> (plaćanje karticom).
        </p>
        <p v-else class="text-toned">
          <NuxtLink :to="{ path: '/club/prijava', query: { redirect: '/kosarica' } }" class="font-semibold text-highlighted underline">Prijavite se u American Club</NuxtLink>
          i za ovu narudžbu dobijte {{ clubPoints }} bodova.
        </p>
      </div>
      <template #footer>
        <div class="space-y-3">
          <UButton
            type="submit"
            size="xl"
            block
            :loading="submitting"
            :icon="state.payment === PAYMENT.cash ? 'i-lucide-check' : 'i-lucide-lock'"
            class="rounded-full"
          >
            {{ state.payment === PAYMENT.cash ? 'Potvrdi narudžbu' : 'Nastavi na plaćanje' }}
          </UButton>
          <UButton
            block
            color="neutral"
            variant="ghost"
            icon="i-lucide-arrow-left"
            @click="emit('back')"
          >
            Natrag na košaricu
          </UButton>
          <p class="text-center text-xs text-muted">
            Naručivanjem prihvaćate
            <NuxtLink to="/uvjeti-prodaje" class="underline" target="_blank">uvjete prodaje</NuxtLink>.
          </p>
        </div>
      </template>
    </UCard>
  </UForm>
</template>
