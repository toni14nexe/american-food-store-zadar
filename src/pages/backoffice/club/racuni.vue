<script setup lang="ts">
definePageMeta({ layout: 'backoffice', middleware: 'admin' })
useSeoMeta({ title: 'Računi · American Club' })

type Person = { id: string; firstname: string | null; lastname: string | null; email: string }
type AdminReceipt = {
  id: string
  image: string
  amount: string | null
  purchasedAt: string | null
  fiscalCode: string | null
  status: 'pending' | 'approved' | 'rejected'
  note: string | null
  points: number | null
  createdAt: string
  reviewedAt: string | null
  user: Person
  reviewedBy: Person | null
}

const { $axios } = useNuxtApp()
const toast = useToast()
const status = ref<'pending' | 'approved' | 'rejected'>('pending')
const page = ref(1)
const perPage = 20
const total = ref(0)
const receipts = ref<AdminReceipt[]>([])
const loading = ref(false)
const pendingBadge = useState('bo-pending-receipts', () => 0)

const name = (p: Person | null) => (p ? [p.firstname, p.lastname].filter(Boolean).join(' ') || p.email : '—')

async function load() {
  loading.value = true
  try {
    const { data } = await $axios.get('/club/admin/receipts', { params: { status: status.value, page: page.value, perPage } })
    receipts.value = data.receipts
    total.value = data.total
    if (status.value === 'pending') pendingBadge.value = data.total
  } finally {
    loading.value = false
  }
}
watch(status, () => { page.value = 1; load() })
watch(page, load)
onMounted(load)

// Review panel
const current = ref<AdminReceipt | null>(null)
const form = reactive({ amount: undefined as number | undefined, purchasedAt: '', fiscalCode: '' })
const preview = ref<{ base: number; points: number; applied: { title: string }[] } | null>(null)
const rejectNote = ref('')
const rejecting = ref(false)
const saving = ref(false)

function open(receipt: AdminReceipt) {
  current.value = receipt
  form.amount = receipt.amount ? Number(receipt.amount) : undefined
  form.purchasedAt = receipt.purchasedAt ? toLocalInput(new Date(receipt.purchasedAt)) : ''
  form.fiscalCode = receipt.fiscalCode ?? ''
  rejectNote.value = ''
  rejecting.value = false
}
const panelOpen = computed({ get: () => !!current.value, set: v => { if (!v) current.value = null } })

let previewTimer: ReturnType<typeof setTimeout> | undefined
watch(() => [form.amount, form.purchasedAt], () => {
  clearTimeout(previewTimer)
  preview.value = null
  if (!form.amount || !form.purchasedAt) return
  previewTimer = setTimeout(async () => {
    try {
      preview.value = (await $axios.get('/club/admin/receipts/preview', {
        params: { amount: form.amount, purchasedAt: new Date(form.purchasedAt).toISOString() }
      })).data
    } catch {}
  }, 300)
})

function next() {
  const index = receipts.value.findIndex(r => r.id === current.value?.id)
  receipts.value.splice(index, 1)
  total.value--
  if (status.value === 'pending') pendingBadge.value = total.value
  const following = receipts.value[index] ?? receipts.value[index - 1]
  if (following) open(following)
  else { current.value = null; load() }
}

async function approve() {
  if (!current.value || !form.amount || !form.purchasedAt) return
  saving.value = true
  try {
    const { data } = await $axios.post(`/club/admin/receipts/${current.value.id}/approve`, {
      amount: form.amount,
      purchasedAt: new Date(form.purchasedAt).toISOString(),
      fiscalCode: form.fiscalCode || undefined
    })
    toast.add({ title: `Odobreno: +${data.points} bodova`, description: name(current.value.user), color: 'success', icon: 'i-lucide-check' })
    next()
  } finally {
    saving.value = false
  }
}

async function reject() {
  if (!current.value || !rejectNote.value.trim()) return
  saving.value = true
  try {
    await $axios.post(`/club/admin/receipts/${current.value.id}/reject`, { note: rejectNote.value.trim() })
    toast.add({ title: 'Račun je odbijen', description: name(current.value.user), color: 'neutral' })
    next()
  } finally {
    saving.value = false
  }
}

const rejectReasons = ['Račun nije iz naše trgovine', 'Fotografija nije čitljiva', 'Račun je već predan', 'Račun je stariji od dopuštenog']
const statusBadge = {
  pending: { label: 'Na čekanju', color: 'info' },
  approved: { label: 'Odobren', color: 'success' },
  rejected: { label: 'Odbijen', color: 'error' }
} as const
</script>

<template>
  <UDashboardPanel id="club-receipts">
    <template #header>
      <UDashboardNavbar title="Računi" icon="i-lucide-scan-text">
        <template #leading><UDashboardSidebarCollapse /></template>
      </UDashboardNavbar>
      <UDashboardToolbar>
        <UTabs
          v-model="status"
          :items="[{ label: 'Na čekanju', value: 'pending' }, { label: 'Odobreni', value: 'approved' }, { label: 'Odbijeni', value: 'rejected' }]"
          :content="false"
          variant="link"
        />
      </UDashboardToolbar>
    </template>

    <template #body>
      <UEmpty
        v-if="!loading && !receipts.length"
        icon="i-lucide-check-check"
        :title="status === 'pending' ? 'Svi računi su pregledani' : 'Nema računa'"
      />
      <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
        <button
          v-for="receipt in receipts"
          :key="receipt.id"
          type="button"
          class="overflow-hidden rounded-xl bg-white text-left ring ring-default transition hover:ring-primary"
          @click="open(receipt)"
        >
          <img :src="cldImage(receipt.image, 400)" alt="" class="aspect-[3/4] w-full bg-muted object-cover" loading="lazy" />
          <div class="space-y-0.5 p-3 text-sm">
            <p class="truncate font-semibold text-highlighted">{{ name(receipt.user) }}</p>
            <p class="text-muted">
              {{ receipt.amount ? formatPrice(Number(receipt.amount)) : '—' }}
              <template v-if="receipt.points"> · +{{ receipt.points }}</template>
            </p>
            <p class="text-xs text-muted">Predano {{ formatISOToDatetime(receipt.createdAt) }}</p>
            <UBadge v-if="status !== 'pending'" :color="statusBadge[receipt.status].color" variant="subtle" size="sm" :label="statusBadge[receipt.status].label" />
          </div>
        </button>
      </div>
      <div v-if="total > perPage" class="mt-4 flex justify-center">
        <UPagination v-model:page="page" :total="total" :items-per-page="perPage" />
      </div>
    </template>
  </UDashboardPanel>

  <USlideover v-model:open="panelOpen" :title="current ? name(current.user) : ''" :description="current?.user.email" :ui="{ content: 'max-w-3xl' }">
    <template #body>
      <div v-if="current" class="grid gap-6 md:grid-cols-[1fr_18rem]">
        <a :href="current.image" target="_blank" rel="noopener" class="block">
          <img :src="cldImage(current.image, 1200)" alt="Račun" class="w-full rounded-xl bg-muted ring ring-default" />
          <span class="mt-1 block text-xs text-muted">Klik za puni prikaz</span>
        </a>

        <div class="space-y-4">
          <template v-if="current.status === 'pending'">
            <UFormField label="Iznos s računa" required>
              <UInputNumber v-model="form.amount" :min="0.01" :step="0.01" :format-options="{ style: 'currency', currency: 'EUR' }" class="w-full" />
            </UFormField>
            <UFormField label="Datum i vrijeme kupnje" required>
              <UInput v-model="form.purchasedAt" type="datetime-local" class="w-full" />
            </UFormField>
            <UFormField label="JIR / ZKI" hint="sprječava dvostruku predaju">
              <UInput v-model="form.fiscalCode" class="w-full font-mono text-xs" />
            </UFormField>

            <div class="rounded-xl bg-muted p-4">
              <p class="text-sm text-muted">Član dobiva</p>
              <p class="text-3xl font-semibold text-highlighted tabular-nums">{{ preview ? `+${preview.points}` : '—' }}</p>
              <p v-if="preview?.applied.length" class="mt-1 text-xs text-toned">
                Osnovno {{ preview.base }} + akcije: {{ preview.applied.map(a => a.title).join(', ') }}
              </p>
            </div>

            <UButton block size="lg" icon="i-lucide-check" label="Odobri" :loading="saving && !rejecting" :disabled="!form.amount || !form.purchasedAt" @click="approve" />

            <div v-if="!rejecting">
              <UButton block color="error" variant="ghost" icon="i-lucide-x" label="Odbij…" @click="rejecting = true" />
            </div>
            <div v-else class="space-y-2 rounded-xl p-3 ring ring-error/40">
              <div class="flex flex-wrap gap-1">
                <UButton v-for="reason in rejectReasons" :key="reason" size="xs" color="neutral" variant="soft" :label="reason" @click="rejectNote = reason" />
              </div>
              <UTextarea v-model="rejectNote" placeholder="Razlog (član ga vidi)" :rows="2" class="w-full" />
              <UButton block color="error" label="Odbij račun" :loading="saving" :disabled="!rejectNote.trim()" @click="reject" />
            </div>
          </template>

          <dl v-else class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
            <dt class="text-muted">Status</dt><dd><UBadge :color="statusBadge[current.status].color" variant="subtle" :label="statusBadge[current.status].label" /></dd>
            <dt class="text-muted">Iznos</dt><dd>{{ current.amount ? formatPrice(Number(current.amount)) : '—' }}</dd>
            <dt class="text-muted">Kupnja</dt><dd>{{ current.purchasedAt ? formatISOToDatetime(current.purchasedAt) : '—' }}</dd>
            <dt class="text-muted">Bodovi</dt><dd>{{ current.points ?? '—' }}</dd>
            <template v-if="current.note"><dt class="text-muted">Razlog</dt><dd>{{ current.note }}</dd></template>
            <dt class="text-muted">Pregledao</dt><dd>{{ name(current.reviewedBy) }}<template v-if="current.reviewedAt">, {{ formatISOToDatetime(current.reviewedAt) }}</template></dd>
            <template v-if="current.fiscalCode"><dt class="text-muted">JIR/ZKI</dt><dd class="font-mono text-xs break-all">{{ current.fiscalCode }}</dd></template>
          </dl>
        </div>
      </div>
    </template>
  </USlideover>
</template>
