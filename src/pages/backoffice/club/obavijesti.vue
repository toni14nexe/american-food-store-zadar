<script setup lang="ts">
definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Obavijesti · American Club' })

type Sent = { id: string; title: string; body: string; link: string | null; createdAt: string }
const { $axios } = useNuxtApp()
const toast = useToast()
const sent = ref<Sent[]>([])
const load = async () => { sent.value = (await $axios.get<Sent[]>('/club/admin/notifications')).data }
onMounted(load)

const form = reactive({ title: '', body: '', link: '', sendEmail: false })
const confirmOpen = ref(false)
const sending = ref(false)
const deleteTarget = ref<Sent | null>(null)

async function send() {
  sending.value = true
  try {
    const { data } = await $axios.post('/club/admin/notifications', { ...form, link: form.link || null })
    toast.add({
      title: 'Obavijest je poslana',
      description: form.sendEmail ? `Email poslan na ${data.emailed} adresa.` : 'Članovi je vide u aplikaciji.',
      color: 'success'
    })
    Object.assign(form, { title: '', body: '', link: '', sendEmail: false })
    confirmOpen.value = false
    await load()
  } finally {
    sending.value = false
  }
}
async function remove() {
  await $axios.delete(`/club/admin/notifications/${deleteTarget.value!.id}`)
  deleteTarget.value = null
  await load()
}
</script>

<template>
  <UDashboardPanel id="club-notifications">
    <template #header>
      <UDashboardNavbar title="Obavijesti" icon="i-lucide-megaphone">
        <template #leading><UDashboardSidebarCollapse /></template>
      </UDashboardNavbar>
    </template>
    <template #body>
      <div class="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <form class="h-fit space-y-4 rounded-xl bg-white p-5 ring ring-default" @submit.prevent="confirmOpen = true">
          <h2 class="font-sans font-semibold text-highlighted">Nova obavijest svim članovima</h2>
          <UFormField label="Naslov" required><UInput v-model="form.title" maxlength="120" class="w-full" /></UFormField>
          <UFormField label="Poruka" required><UTextarea v-model="form.body" :rows="5" maxlength="2000" class="w-full" /></UFormField>
          <UFormField label="Poveznica" hint="neobavezno" help="npr. /club/nagrade ili /webshop"><UInput v-model="form.link" class="w-full" /></UFormField>
          <USwitch
            v-model="form.sendEmail"
            label="Pošalji i emailom"
            description="Samo članovima koji su pristali na obavijesti. Bez toga se obavijest vidi samo u aplikaciji."
          />
          <UButton type="submit" icon="i-lucide-send" label="Pošalji" :disabled="!form.title.trim() || !form.body.trim()" />
        </form>

        <div>
          <h2 class="mb-3 font-sans font-semibold text-highlighted">Poslano</h2>
          <p v-if="!sent.length" class="text-sm text-muted">Još nema poslanih obavijesti.</p>
          <ul class="space-y-2">
            <li v-for="n in sent" :key="n.id" class="flex gap-3 rounded-xl bg-white p-4 ring ring-default">
              <div class="min-w-0 flex-1">
                <p class="font-medium text-highlighted">{{ n.title }}</p>
                <p class="line-clamp-2 text-sm text-toned">{{ n.body }}</p>
                <p class="mt-1 text-xs text-muted">{{ formatISOToDatetime(n.createdAt) }}</p>
              </div>
              <UButton icon="i-lucide-trash-2" color="error" variant="ghost" size="sm" aria-label="Obriši" @click="deleteTarget = n" />
            </li>
          </ul>
        </div>
      </div>
    </template>
  </UDashboardPanel>

  <UModal v-model:open="confirmOpen" title="Poslati obavijest?" :description="form.sendEmail ? 'Obavijest ide u aplikaciju i emailom članovima s privolom. Email se ne može povući.' : 'Obavijest će se prikazati svim članovima u aplikaciji.'">
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" label="Odustani" @click="confirmOpen = false" />
        <UButton icon="i-lucide-send" label="Pošalji" :loading="sending" @click="send" />
      </div>
    </template>
  </UModal>
  <UModal :open="!!deleteTarget" title="Obrisati obavijest?" description="Nestat će iz aplikacije članova. Već poslani emailovi ostaju." @update:open="v => !v && (deleteTarget = null)">
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" label="Odustani" @click="deleteTarget = null" />
        <UButton color="error" label="Obriši" @click="remove" />
      </div>
    </template>
  </UModal>
</template>
