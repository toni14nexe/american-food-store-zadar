<script setup lang="ts">
definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Kodovi za popust' })

type DiscountCode = {
  id: string
  code: string
  percent: number
  description: string | null
  validFrom: string
  validTo: string
  active: boolean
  showBanner: boolean
  minAmount: string | number | null
  maxUses: number | null
  usedCount: number
}

const { $axios } = useNuxtApp()
const toast = useToast()
const codes = ref<DiscountCode[]>([])
const loading = ref(true)
async function load() {
  try {
    codes.value = (await $axios.get<DiscountCode[]>('/discounts')).data
  } finally {
    loading.value = false
  }
}
onMounted(load)

const DAY = 86_400_000
const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}
const empty = () => ({
  id: '',
  code: '',
  percent: 15 as number | null,
  description: '',
  validFrom: toLocalInput(startOfToday()),
  validTo: toLocalInput(new Date(startOfToday().getTime() + 8 * DAY - 60_000)), // 7 days, until 23:59
  minAmount: null as number | null,
  maxUses: null as number | null,
  active: true,
  showBanner: true
})
const form = reactive(empty())
const editing = ref(false)
const saving = ref(false)
const deleteTarget = ref<DiscountCode | null>(null)

function edit(d?: DiscountCode) {
  Object.assign(
    form,
    empty(),
    d
      ? {
          ...d,
          description: d.description ?? '',
          minAmount: d.minAmount === null ? null : Number(d.minAmount),
          validFrom: toLocalInput(new Date(d.validFrom)),
          validTo: toLocalInput(new Date(d.validTo))
        }
      : {}
  )
  editing.value = true
}

/** A short code that is easy to type, e.g. AFS-K7P2. */
function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  form.code = 'AFS-' + Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

async function save() {
  saving.value = true
  try {
    const body = {
      ...form,
      code: form.code.trim().toUpperCase(),
      validFrom: new Date(form.validFrom).toISOString(),
      validTo: new Date(form.validTo).toISOString()
    }
    if (form.id) await $axios.put(`/discounts/${form.id}`, body)
    else await $axios.post('/discounts', body)
    toast.add({ title: `Kod ${body.code} je spremljen`, color: 'success' })
    editing.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function toggle(d: DiscountCode) {
  await $axios.put(`/discounts/${d.id}`, { ...d, active: !d.active })
  await load()
}

async function remove() {
  await $axios.delete(`/discounts/${deleteTarget.value!.id}`)
  deleteTarget.value = null
  await load()
}

function copy(code: string) {
  navigator.clipboard?.writeText(code)
  toast.add({ title: `Kod ${code} je kopiran`, icon: 'i-lucide-copy', color: 'neutral' })
}

const state = (d: DiscountCode) => {
  const t = Date.now()
  if (!d.active) return { label: 'Isključen', color: 'neutral' as const }
  if (new Date(d.validTo).getTime() < t) return { label: 'Istekao', color: 'neutral' as const }
  if (d.maxUses !== null && d.usedCount >= d.maxUses) return { label: 'Iskorišten', color: 'neutral' as const }
  if (new Date(d.validFrom).getTime() > t) return { label: 'Zakazan', color: 'info' as const }
  return { label: 'Vrijedi', color: 'success' as const }
}
const fmt = (d: string) =>
  new Date(d).toLocaleString('hr-HR', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <UDashboardPanel id="discount-codes">
    <template #header>
      <UDashboardNavbar title="Kodovi za popust" icon="i-lucide-badge-percent">
        <template #leading><UDashboardSidebarCollapse /></template>
        <template #right><UButton icon="i-lucide-plus" label="Novi kod" @click="edit()" /></template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <p class="max-w-3xl text-sm text-muted">
        Kupci upisuju kod u košarici i dobivaju postotak popusta na proizvode (dostava se ne umanjuje).
        Kod vrijedi samo u zadanom razdoblju. Uključite <strong>„Prikaži na stranici”</strong> i kod će
        biti istaknut na vrhu web stranice dok vrijedi.
      </p>

      <div v-if="loading" class="grid gap-3 lg:grid-cols-2">
        <USkeleton v-for="i in 2" :key="i" class="h-28 rounded-xl" />
      </div>
      <UEmpty
        v-else-if="!codes.length"
        icon="i-lucide-badge-percent"
        title="Još nema kodova za popust"
        description="Npr. 15% popusta na online narudžbe tijekom blagdana."
        :actions="[{ label: 'Novi kod', icon: 'i-lucide-plus', onClick: () => edit() }]"
      />
      <div v-else class="grid gap-3 lg:grid-cols-2">
        <div v-for="d in codes" :key="d.id" class="flex gap-4 rounded-xl bg-white p-4 ring ring-default">
          <div class="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg font-bold text-primary">
            {{ d.percent }}%
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" class="font-mono text-base font-semibold text-highlighted hover:underline" title="Kopiraj" @click="copy(d.code)">
                {{ d.code }}
              </button>
              <UBadge :color="state(d).color" variant="subtle" size="sm" :label="state(d).label" />
              <UBadge v-if="d.showBanner" color="secondary" variant="subtle" size="sm" icon="i-lucide-megaphone" label="Na stranici" />
            </div>
            <p class="mt-1 text-xs text-muted">{{ fmt(d.validFrom) }} – {{ fmt(d.validTo) }}</p>
            <p class="mt-1 text-xs text-toned">
              Iskorišten {{ d.usedCount }}<template v-if="d.maxUses !== null"> / {{ d.maxUses }}</template> puta
              <template v-if="d.minAmount !== null"> · od {{ formatPrice(d.minAmount) }}</template>
            </p>
            <p v-if="d.description" class="mt-1 truncate text-xs text-muted">{{ d.description }}</p>
          </div>
          <div class="flex flex-col items-end gap-1">
            <USwitch :model-value="d.active" size="sm" aria-label="Uključen" @update:model-value="toggle(d)" />
            <div class="flex">
              <UButton icon="i-lucide-pencil" color="neutral" variant="ghost" size="sm" aria-label="Uredi" @click="edit(d)" />
              <UButton icon="i-lucide-trash-2" color="error" variant="ghost" size="sm" aria-label="Obriši" @click="deleteTarget = d" />
            </div>
          </div>
        </div>
      </div>
    </template>
  </UDashboardPanel>

  <USlideover v-model:open="editing" :title="form.id ? 'Uredi kod za popust' : 'Novi kod za popust'">
    <template #body>
      <form id="discount-form" class="space-y-4" @submit.prevent="save">
        <UFormField label="Kod" required help="Ono što kupac upisuje, npr. BOZIC15. Slova bez kvačica, brojke, - i _.">
          <div class="flex gap-2">
            <UInput v-model="form.code" class="flex-1" :ui="{ base: 'font-mono uppercase' }" maxlength="30" />
            <UButton color="neutral" variant="outline" icon="i-lucide-dices" label="Generiraj" @click="generateCode" />
          </div>
        </UFormField>
        <UFormField label="Popust (%)" required>
          <div class="flex flex-wrap items-center gap-2">
            <UInputNumber v-model="form.percent" :min="1" :max="90" class="w-32" />
            <UButton
              v-for="p in [10, 15, 20, 25]"
              :key="p"
              size="sm"
              :label="`${p}%`"
              :color="form.percent === p ? 'primary' : 'neutral'"
              :variant="form.percent === p ? 'solid' : 'outline'"
              @click="form.percent = p"
            />
          </div>
        </UFormField>
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Vrijedi od" required><UInput v-model="form.validFrom" type="datetime-local" class="w-full" /></UFormField>
          <UFormField label="Vrijedi do" required><UInput v-model="form.validTo" type="datetime-local" class="w-full" /></UFormField>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Za narudžbe od" hint="neobavezno" help="Iznos proizvoda bez dostave.">
            <UInputNumber v-model="form.minAmount" :min="0" :format-options="{ style: 'currency', currency: 'EUR' }" class="w-full" />
          </UFormField>
          <UFormField label="Broj korištenja" hint="neobavezno" help="Prazno = bez ograničenja.">
            <UInputNumber v-model="form.maxUses" :min="1" class="w-full" />
          </UFormField>
        </div>
        <UFormField label="Bilješka" hint="vidite samo vi">
          <UTextarea v-model="form.description" :rows="2" class="w-full" placeholder="Npr. Instagram objava za Božić" />
        </UFormField>
        <USwitch v-model="form.showBanner" label="Prikaži na stranici" description="Istaknuto na vrhu web stranice dok kod vrijedi." />
        <USwitch v-model="form.active" label="Uključen" />
      </form>
    </template>
    <template #footer>
      <UButton type="submit" form="discount-form" block :loading="saving" label="Spremi" />
    </template>
  </USlideover>

  <UModal
    :open="!!deleteTarget"
    title="Obrisati kod za popust?"
    :description="`${deleteTarget?.code} – narudžbe u kojima je korišten ostaju nepromijenjene.`"
    @update:open="v => !v && (deleteTarget = null)"
  >
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" label="Odustani" @click="deleteTarget = null" />
        <UButton color="error" label="Obriši" @click="remove" />
      </div>
    </template>
  </UModal>
</template>
