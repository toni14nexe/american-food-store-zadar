<script setup lang="ts">
import type { Promotion } from '~/types/club'

definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Akcije · American Club' })

const { $axios } = useNuxtApp()
const toast = useToast()
const promotions = ref<Promotion[]>([])
const load = async () => { promotions.value = (await $axios.get<Promotion[]>('/club/admin/promotions')).data }
onMounted(load)

const kinds = [
  { label: 'Množitelj bodova (npr. ×2)', value: 'multiplier' },
  { label: 'Bonus bodovi po računu', value: 'bonus' },
  { label: 'Samo obavijest (popust, nova nagrada…)', value: 'info' }
]
const presets = [
  { label: 'Dvostruki bodovi', apply: { title: 'Dvostruki bodovi', kind: 'multiplier', multiplier: 2 } },
  { label: 'Trostruki bodovi', apply: { title: 'Trostruki bodovi', kind: 'multiplier', multiplier: 3 } },
  { label: 'Subotnji bonus', apply: { title: 'Subotom dvostruki bodovi', kind: 'multiplier', multiplier: 2, weekdays: [6] } },
  { label: 'Happy hour', apply: { title: 'Happy hour', kind: 'multiplier', multiplier: 2, startTime: '17:00', endTime: '19:00' } },
  { label: 'Bonus iznad 30 €', apply: { title: '+100 bodova za kupnju iznad 30 €', kind: 'bonus', bonusPoints: 100, minAmount: 30 } }
]

const now = () => toLocalInput(new Date())
const empty = () => ({
  id: '', title: '', description: '', image: null as string | null, kind: 'multiplier' as Promotion['kind'],
  multiplier: 2 as number | null, bonusPoints: 50 as number | null, minAmount: null as number | null,
  weekdays: [] as number[], startTime: '', endTime: '', startsAt: now(), endsAt: toLocalInput(new Date(Date.now() + 7 * 86_400_000)), active: true
})
const form = reactive(empty())
const editing = ref(false)
const saving = ref(false)
const deleteTarget = ref<Promotion | null>(null)

function edit(p?: Promotion) {
  Object.assign(form, empty(), p
    ? {
        ...p,
        description: p.description ?? '',
        startTime: p.startTime ?? '',
        endTime: p.endTime ?? '',
        multiplier: p.multiplier ? Number(p.multiplier) : 2,
        bonusPoints: p.bonusPoints ?? 50,
        minAmount: p.minAmount ? Number(p.minAmount) : null,
        startsAt: toLocalInput(new Date(p.startsAt)),
        endsAt: toLocalInput(new Date(p.endsAt))
      }
    : {})
  editing.value = true
}

async function save() {
  saving.value = true
  try {
    const body = { ...form, startsAt: new Date(form.startsAt).toISOString(), endsAt: new Date(form.endsAt).toISOString() }
    if (form.id) await $axios.put(`/club/admin/promotions/${form.id}`, body)
    else await $axios.post('/club/admin/promotions', body)
    toast.add({ title: 'Akcija je spremljena', color: 'success' })
    editing.value = false
    await load()
  } finally {
    saving.value = false
  }
}
async function remove() {
  await $axios.delete(`/club/admin/promotions/${deleteTarget.value!.id}`)
  deleteTarget.value = null
  await load()
}

function toggleDay(day: number) {
  form.weekdays = form.weekdays.includes(day) ? form.weekdays.filter(d => d !== day) : [...form.weekdays, day].sort()
}
const state = (p: Promotion) => {
  const t = Date.now()
  if (!p.active) return { label: 'Isključena', color: 'neutral' as const }
  if (new Date(p.endsAt).getTime() < t) return { label: 'Završena', color: 'neutral' as const }
  if (new Date(p.startsAt).getTime() > t) return { label: 'Zakazana', color: 'info' as const }
  return { label: 'Aktivna', color: 'success' as const }
}
const fmt = (d: string) => new Date(d).toLocaleString('hr-HR', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <UDashboardPanel id="club-promotions">
    <template #header>
      <UDashboardNavbar title="Akcije" icon="i-lucide-sparkles">
        <template #leading><UDashboardSidebarCollapse /></template>
        <template #right><UButton icon="i-lucide-plus" label="Nova akcija" @click="edit()" /></template>
      </UDashboardNavbar>
    </template>
    <template #body>
      <UEmpty v-if="!promotions.length" icon="i-lucide-sparkles" title="Još nema akcija" description="Dvostruki bodovi, subotnji bonus, happy hour…" :actions="[{ label: 'Nova akcija', icon: 'i-lucide-plus', onClick: () => edit() }]" />
      <div v-else class="grid gap-3 lg:grid-cols-2">
        <div v-for="p in promotions" :key="p.id" class="flex gap-4 rounded-xl bg-white p-4 ring ring-default">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="font-semibold text-highlighted">{{ p.title }}</p>
              <UBadge :color="state(p).color" variant="subtle" size="sm" :label="state(p).label" />
            </div>
            <p v-if="promotionSummary(p)" class="text-sm font-medium text-primary">{{ promotionSummary(p) }}</p>
            <p class="mt-1 text-xs text-muted">{{ fmt(p.startsAt) }} – {{ fmt(p.endsAt) }}</p>
          </div>
          <div class="flex flex-col">
            <UButton icon="i-lucide-pencil" color="neutral" variant="ghost" size="sm" aria-label="Uredi" @click="edit(p)" />
            <UButton icon="i-lucide-trash-2" color="error" variant="ghost" size="sm" aria-label="Obriši" @click="deleteTarget = p" />
          </div>
        </div>
      </div>
    </template>
  </UDashboardPanel>

  <USlideover v-model:open="editing" :title="form.id ? 'Uredi akciju' : 'Nova akcija'">
    <template #body>
      <form id="promo-form" class="space-y-4" @submit.prevent="save">
        <div v-if="!form.id" class="flex flex-wrap gap-1.5">
          <UButton v-for="preset in presets" :key="preset.label" size="xs" color="neutral" variant="soft" :label="preset.label" @click="Object.assign(form, empty(), preset.apply)" />
        </div>
        <UFormField label="Naziv" required><UInput v-model="form.title" class="w-full" /></UFormField>
        <UFormField label="Vrsta"><USelect v-model="form.kind" :items="kinds" class="w-full" /></UFormField>
        <UFormField v-if="form.kind === 'multiplier'" label="Množitelj" help="2 = dvostruki bodovi. Ako vrijedi više akcija, primjenjuje se najveći množitelj.">
          <UInputNumber v-model="form.multiplier" :min="1.1" :max="10" :step="0.5" class="w-full" />
        </UFormField>
        <div v-if="form.kind === 'bonus'" class="grid grid-cols-2 gap-3">
          <UFormField label="Bonus bodovi"><UInputNumber v-model="form.bonusPoints" :min="1" class="w-full" /></UFormField>
          <UFormField label="Za račune od" hint="neobavezno"><UInputNumber v-model="form.minAmount" :min="0" :format-options="{ style: 'currency', currency: 'EUR' }" class="w-full" /></UFormField>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Početak" required><UInput v-model="form.startsAt" type="datetime-local" class="w-full" /></UFormField>
          <UFormField label="Kraj" required><UInput v-model="form.endsAt" type="datetime-local" class="w-full" /></UFormField>
        </div>
        <template v-if="form.kind !== 'info'">
          <UFormField label="Samo ovim danima" hint="prazno = svaki dan">
            <div class="flex flex-wrap gap-1">
              <UButton
                v-for="i in [1, 2, 3, 4, 5, 6, 0]" :key="i" size="sm" :label="WEEKDAY_SHORT[i]"
                :color="form.weekdays.includes(i) ? 'primary' : 'neutral'" :variant="form.weekdays.includes(i) ? 'solid' : 'outline'"
                @click="toggleDay(i)"
              />
            </div>
          </UFormField>
          <div class="grid grid-cols-2 gap-3">
            <UFormField label="Od sata" hint="neobavezno"><UInput v-model="form.startTime" type="time" class="w-full" /></UFormField>
            <UFormField label="Do sata" hint="neobavezno"><UInput v-model="form.endTime" type="time" class="w-full" /></UFormField>
          </div>
        </template>
        <UFormField label="Opis za članove"><UTextarea v-model="form.description" :rows="3" class="w-full" /></UFormField>
        <USwitch v-model="form.active" label="Uključena" />
      </form>
    </template>
    <template #footer>
      <UButton type="submit" form="promo-form" block :loading="saving" label="Spremi" />
    </template>
  </USlideover>

  <UModal :open="!!deleteTarget" title="Obrisati akciju?" :description="deleteTarget?.title" @update:open="v => !v && (deleteTarget = null)">
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" label="Odustani" @click="deleteTarget = null" />
        <UButton color="error" label="Obriši" @click="remove" />
      </div>
    </template>
  </UModal>
</template>
