<script setup lang="ts">
definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Postavke kluba · American Club' })

const { $axios } = useNuxtApp()
const form = reactive({ signupBonus: 100, pointsPerEuro: 10, pointsValidMonths: 12, birthdayBonus: 100, couponValidDays: 30, receiptMaxAgeDays: 14 })
const saving = ref(false)
onMounted(async () => Object.assign(form, (await $axios.get('/club/admin/settings')).data))

const fields = [
  { key: 'signupBonus', label: 'Bodovi za učlanjenje', help: 'Dodjeljuju se kad član potvrdi email.' },
  { key: 'pointsPerEuro', label: 'Bodova po euru', help: 'Osnovica prije akcija.' },
  { key: 'pointsValidMonths', label: 'Trajanje bodova (mjeseci)', help: 'Vrijedi za bodove dodijeljene nakon promjene.' },
  { key: 'birthdayBonus', label: 'Rođendanski bodovi', help: '0 = bez rođendanskog poklona.' },
  { key: 'couponValidDays', label: 'Trajanje kupona (dana)', help: 'Neiskorišteni kupon nakon toga istječe, a bodovi se oslobađaju.' },
  { key: 'receiptMaxAgeDays', label: 'Rok za predaju računa (dana)', help: 'Stariji računi se ne primaju.' }
] as const

async function save() {
  saving.value = true
  try {
    await $axios.put('/club/admin/settings', form)
    useToast().add({ title: 'Postavke su spremljene', color: 'success' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UDashboardPanel id="club-settings">
    <template #header>
      <UDashboardNavbar title="Postavke kluba" icon="i-lucide-sliders-horizontal">
        <template #leading><UDashboardSidebarCollapse /></template>
      </UDashboardNavbar>
    </template>
    <template #body>
      <form class="max-w-2xl space-y-5 rounded-xl bg-white p-6 ring ring-default" @submit.prevent="save">
        <div class="grid gap-5 sm:grid-cols-2">
          <UFormField v-for="field in fields" :key="field.key" :label="field.label" :help="field.help">
            <UInputNumber v-model="form[field.key]" :min="0" class="w-full" />
          </UFormField>
        </div>
        <UAlert color="warning" variant="subtle" icon="i-lucide-info" description="Promjene ovih pravila najavite članovima (Obavijesti) i uskladite tekst na stranici /club/pravila." />
        <UButton type="submit" :loading="saving" label="Spremi" />
      </form>
    </template>
  </UDashboardPanel>
</template>
