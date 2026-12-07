<script setup lang="ts">
import type QrScanner from 'qr-scanner'

definePageMeta({ layout: 'backoffice', middleware: 'staff' })
useSeoMeta({ title: 'Blagajna · Backoffice' })

type CouponInfo = {
  code: string
  title: string
  description: string | null
  image: string | null
  points: number
  status: 'active' | 'redeemed' | 'cancelled' | 'expired'
  expiresAt: string
  redeemedAt: string | null
  redeemedBy: { name: string } | null
  member: { name: string }
}
type Redemption = { code: string; title: string; points: number; redeemedAt: string; member: { name: string } }

const { $axios } = useNuxtApp()
const toast = useToast()
const video = useTemplateRef<HTMLVideoElement>('video')
const code = ref('')
const coupon = ref<CouponInfo | null>(null)
const looking = ref(false)
const confirming = ref(false)
const scanning = ref(false)
const today = ref<Redemption[]>([])
let scanner: QrScanner | null = null

async function loadToday() {
  today.value = (await $axios.get<Redemption[]>('/club/staff/redemptions')).data
}
onMounted(loadToday)

async function lookup(raw = code.value) {
  const value = raw.trim()
  if (!value) return
  looking.value = true
  try {
    coupon.value = (await $axios.get<CouponInfo>(`/club/staff/coupons/${encodeURIComponent(value)}`)).data
    code.value = coupon.value.code
  } catch {
    coupon.value = null
  } finally {
    looking.value = false
  }
}

async function startScan() {
  const { default: Scanner } = await import('qr-scanner')
  scanning.value = true
  await nextTick()
  scanner = new Scanner(
    video.value!,
    result => {
      stopScan()
      lookup(result.data)
    },
    { returnDetailedScanResult: true, highlightScanRegion: true, preferredCamera: 'environment' }
  )
  try {
    await scanner.start()
  } catch {
    stopScan()
    toast.add({ title: 'Kamera nije dostupna', description: 'Dopustite pristup kameri ili upišite kod ručno.', color: 'error' })
  }
}
function stopScan() {
  scanner?.stop()
  scanner?.destroy()
  scanner = null
  scanning.value = false
}
onBeforeUnmount(stopScan)

async function confirm() {
  if (!coupon.value) return
  confirming.value = true
  try {
    await $axios.post(`/club/staff/coupons/${encodeURIComponent(coupon.value.code)}/redeem`)
    toast.add({ title: 'Nagrada je izdana', description: `${coupon.value.title} – ${coupon.value.member.name}`, color: 'success', icon: 'i-lucide-check' })
    coupon.value = null
    code.value = ''
    await loadToday()
  } finally {
    confirming.value = false
  }
}

const statusInfo = computed(() => {
  switch (coupon.value?.status) {
    case 'active': return { color: 'success' as const, label: 'Važeći kupon', icon: 'i-lucide-badge-check' }
    case 'redeemed': return { color: 'error' as const, label: 'Već iskorišten', icon: 'i-lucide-ban' }
    case 'expired': return { color: 'warning' as const, label: 'Istekao', icon: 'i-lucide-hourglass' }
    default: return { color: 'neutral' as const, label: 'Otkazan', icon: 'i-lucide-x' }
  }
})
</script>

<template>
  <UDashboardPanel id="till">
    <template #header>
      <UDashboardNavbar title="Blagajna" icon="i-lucide-scan-qr-code">
        <template #leading><UDashboardSidebarCollapse /></template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[1fr_20rem]">
        <div class="space-y-5">
          <UCard :ui="{ root: 'bg-white' }">
            <div v-if="scanning" class="space-y-3">
              <video ref="video" class="aspect-square w-full rounded-xl bg-black object-cover" muted playsinline />
              <UButton block color="neutral" variant="outline" icon="i-lucide-x" label="Zatvori kameru" @click="stopScan" />
            </div>
            <div v-else class="space-y-4">
              <UButton block size="xl" icon="i-lucide-scan-qr-code" label="Skeniraj QR kupon" class="rounded-full" @click="startScan" />
              <USeparator label="ili upišite kod" />
              <form class="flex gap-2" @submit.prevent="lookup()">
                <UInput v-model="code" placeholder="AC-XXXX-XXXX" size="xl" class="flex-1 font-mono uppercase" autocomplete="off" />
                <UButton type="submit" size="xl" :loading="looking" label="Provjeri" />
              </form>
            </div>
          </UCard>

          <UCard v-if="coupon" :ui="{ root: 'bg-white' }">
            <div class="flex items-start gap-4">
              <img v-if="coupon.image" :src="cldImage(coupon.image, 200)" alt="" class="size-20 rounded-xl object-cover" />
              <div class="min-w-0 flex-1">
                <UBadge :color="statusInfo.color" :icon="statusInfo.icon" :label="statusInfo.label" variant="subtle" size="lg" />
                <h2 class="mt-2 text-2xl font-semibold text-highlighted">{{ coupon.title }}</h2>
                <p v-if="coupon.description" class="text-sm text-muted">{{ coupon.description }}</p>
              </div>
            </div>
            <dl class="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt class="text-muted">Član</dt><dd class="font-medium">{{ coupon.member.name }}</dd>
              <dt class="text-muted">Kod</dt><dd class="font-mono">{{ coupon.code }}</dd>
              <dt class="text-muted">Bodovi</dt><dd>{{ coupon.points }}</dd>
              <template v-if="coupon.redeemedAt">
                <dt class="text-muted">Iskorišten</dt>
                <dd>{{ formatISOToDatetime(coupon.redeemedAt) }}<template v-if="coupon.redeemedBy"> · {{ coupon.redeemedBy.name }}</template></dd>
              </template>
            </dl>
            <template #footer>
              <div class="flex gap-2">
                <UButton color="neutral" variant="ghost" label="Odustani" @click="coupon = null; code = ''" />
                <UButton
                  v-if="coupon.status === 'active'"
                  class="ms-auto rounded-full"
                  size="xl"
                  icon="i-lucide-check"
                  label="Potvrdi i izdaj nagradu"
                  :loading="confirming"
                  @click="confirm"
                />
              </div>
            </template>
          </UCard>
        </div>

        <UCard :ui="{ root: 'bg-white h-fit' }">
          <template #header>
            <h2 class="font-semibold text-highlighted">Danas izdano ({{ today.length }})</h2>
          </template>
          <p v-if="!today.length" class="text-sm text-muted">Još ništa.</p>
          <ul v-else class="space-y-3 text-sm">
            <li v-for="item in today" :key="item.code">
              <p class="font-medium text-highlighted">{{ item.title }}</p>
              <p class="text-muted">{{ item.member.name }} · {{ new Date(item.redeemedAt).toLocaleTimeString('hr-HR', { hour: '2-digit', minute: '2-digit' }) }}</p>
            </li>
          </ul>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
