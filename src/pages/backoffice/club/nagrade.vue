<script setup lang="ts">
definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Nagrade · American Club' })

type Reward = {
  id: string; title: string; description: string | null; image: string | null; points: number; active: boolean
  sortOrder: number; availableFrom: string | null; availableTo: string | null; redeemed: number
}
const { $axios } = useNuxtApp()
const toast = useToast()
const rewards = ref<Reward[]>([])
const load = async () => { rewards.value = (await $axios.get<Reward[]>('/club/admin/rewards')).data }
onMounted(load)

const empty = () => ({ id: '', title: '', description: '', image: null as string | null, points: 100, active: true, sortOrder: 0, availableFrom: '', availableTo: '' })
const form = reactive(empty())
const editing = ref(false)
const saving = ref(false)
const deleteTarget = ref<Reward | null>(null)

function edit(reward?: Reward) {
  Object.assign(form, empty(), reward
    ? { ...reward, description: reward.description ?? '', availableFrom: reward.availableFrom?.slice(0, 10) ?? '', availableTo: reward.availableTo?.slice(0, 10) ?? '' }
    : {})
  editing.value = true
}

async function save() {
  saving.value = true
  try {
    const body = {
      ...form,
      availableFrom: form.availableFrom ? new Date(`${form.availableFrom}T00:00`).toISOString() : null,
      availableTo: form.availableTo ? new Date(`${form.availableTo}T23:59:59`).toISOString() : null
    }
    if (form.id) await $axios.put(`/club/admin/rewards/${form.id}`, body)
    else await $axios.post('/club/admin/rewards', body)
    toast.add({ title: 'Nagrada je spremljena', color: 'success' })
    editing.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function remove() {
  await $axios.delete(`/club/admin/rewards/${deleteTarget.value!.id}`)
  deleteTarget.value = null
  await load()
}
</script>

<template>
  <UDashboardPanel id="club-rewards">
    <template #header>
      <UDashboardNavbar title="Nagrade" icon="i-lucide-gift">
        <template #leading><UDashboardSidebarCollapse /></template>
        <template #right><UButton icon="i-lucide-plus" label="Nova nagrada" @click="edit()" /></template>
      </UDashboardNavbar>
    </template>
    <template #body>
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div v-for="reward in rewards" :key="reward.id" class="flex gap-4 rounded-xl bg-white p-4 ring ring-default" :class="{ 'opacity-60': !reward.active }">
          <img v-if="reward.image" :src="cldImage(reward.image, 200)" alt="" class="size-20 shrink-0 rounded-lg object-cover" />
          <div v-else class="flex size-20 shrink-0 items-center justify-center rounded-lg bg-muted"><UIcon name="i-lucide-gift" class="size-7 text-muted" /></div>
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-highlighted">{{ reward.title }}</p>
            <p class="text-sm font-medium text-primary">{{ formatPoints(reward.points) }} bodova</p>
            <p class="mt-1 text-xs text-muted">
              Iskorišteno {{ reward.redeemed }}×
              <template v-if="!reward.active"> · skriveno</template>
              <template v-if="reward.availableTo"> · do {{ new Date(reward.availableTo).toLocaleDateString('hr-HR') }}</template>
            </p>
          </div>
          <div class="flex flex-col">
            <UButton icon="i-lucide-pencil" color="neutral" variant="ghost" size="sm" aria-label="Uredi" @click="edit(reward)" />
            <UButton icon="i-lucide-trash-2" color="error" variant="ghost" size="sm" aria-label="Obriši" @click="deleteTarget = reward" />
          </div>
        </div>
      </div>
    </template>
  </UDashboardPanel>

  <USlideover v-model:open="editing" :title="form.id ? 'Uredi nagradu' : 'Nova nagrada'">
    <template #body>
      <form id="reward-form" class="space-y-4" @submit.prevent="save">
        <UFormField label="Naziv" required><UInput v-model="form.title" class="w-full" /></UFormField>
        <UFormField label="Bodovi" required><UInputNumber v-model="form.points" :min="1" class="w-full" /></UFormField>
        <UFormField label="Opis"><UTextarea v-model="form.description" :rows="3" class="w-full" /></UFormField>
        <UFormField label="Slika"><ClubImageField v-model="form.image" folder="club-rewards" /></UFormField>
        <div class="grid grid-cols-2 gap-3">
          <UFormField label="Dostupno od" hint="neobavezno"><UInput v-model="form.availableFrom" type="date" class="w-full" /></UFormField>
          <UFormField label="Dostupno do" hint="neobavezno"><UInput v-model="form.availableTo" type="date" class="w-full" /></UFormField>
        </div>
        <UFormField label="Redoslijed" help="Kod jednakih bodova manji broj ide prvi."><UInputNumber v-model="form.sortOrder" class="w-full" /></UFormField>
        <USwitch v-model="form.active" label="Vidljivo članovima" />
      </form>
    </template>
    <template #footer>
      <UButton type="submit" form="reward-form" block :loading="saving" label="Spremi" />
    </template>
  </USlideover>

  <UModal :open="!!deleteTarget" title="Obrisati nagradu?" :description="deleteTarget?.title" @update:open="v => !v && (deleteTarget = null)">
    <template #body><p class="text-sm text-muted">Već izdani kuponi za ovu nagradu ostaju važeći.</p></template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" label="Odustani" @click="deleteTarget = null" />
        <UButton color="error" label="Obriši" @click="remove" />
      </div>
    </template>
  </UModal>
</template>
