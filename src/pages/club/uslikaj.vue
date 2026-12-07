<script setup lang="ts">
definePageMeta({ layout: 'club', middleware: 'club' })
useSeoMeta({ title: 'Uslikaj račun · American Club' })

const { $axios } = useNuxtApp()
const { upload } = useCloudinaryUpload()
const toast = useToast()
const { me } = useClub()
const perEuro = computed(() => me.value?.settings.pointsPerEuro ?? 10)
const maxAge = computed(() => me.value?.settings.receiptMaxAgeDays ?? 14)

const cameraInput = useTemplateRef<HTMLInputElement>('camera')
const galleryInput = useTemplateRef<HTMLInputElement>('gallery')

const photo = ref<Blob | null>(null)
const preview = ref<string | null>(null)
const reading = ref(false)
const qrFound = ref(false)
const submitting = ref(false)
const submitted = ref<{ points: number } | null>(null)
const form = reactive<{ amount: number | undefined; purchasedAt: string; fiscalCode: string | null }>({
  amount: undefined,
  purchasedAt: '',
  fiscalCode: null
})
const now = toLocalInput(new Date())

async function onFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  ;(event.target as HTMLInputElement).value = ''
  if (!file) return
  reading.value = true
  qrFound.value = false
  Object.assign(form, { amount: undefined, purchasedAt: '', fiscalCode: null })
  try {
    photo.value = await compressImage(file)
    if (preview.value) URL.revokeObjectURL(preview.value)
    preview.value = URL.createObjectURL(photo.value)

    // Read the fiscal QR code from the full-resolution photo.
    const { default: QrScanner } = await import('qr-scanner')
    const result = await QrScanner.scanImage(file, { returnDetailedScanResult: true }).catch(() => null)
    const parsed = result ? parseFiscalQr(result.data) : null
    if (parsed) {
      qrFound.value = true
      form.fiscalCode = parsed.fiscalCode
      if (parsed.amount) form.amount = parsed.amount
      if (parsed.purchasedAt) form.purchasedAt = parsed.purchasedAt
    }
  } catch (error) {
    console.error(error)
    toast.add({ title: 'Fotografiju nije moguće obraditi', description: 'Pokušajte ponovno ili odaberite drugu sliku.', color: 'error' })
    photo.value = null
  } finally {
    reading.value = false
  }
}

const canSubmit = computed(() => !!photo.value && !!form.amount && form.amount > 0 && !!form.purchasedAt)

async function submit() {
  if (!canSubmit.value) return
  submitting.value = true
  try {
    const image = await upload(new File([photo.value!], 'racun.jpg', { type: 'image/jpeg' }), 'image', 'club-receipts')
    await $axios.post('/club/receipts', {
      image,
      amount: form.amount,
      purchasedAt: new Date(form.purchasedAt).toISOString(),
      fiscalCode: form.fiscalCode
    })
    submitted.value = { points: Math.floor(form.amount! * perEuro.value) }
  } catch (error: any) {
    if (!error?.response) toast.add({ title: 'Učitavanje fotografije nije uspjelo', description: 'Provjerite vezu i pokušajte ponovno.', color: 'error' })
  } finally {
    submitting.value = false
  }
}

function reset() {
  submitted.value = null
  photo.value = null
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = null
}
onBeforeUnmount(() => preview.value && URL.revokeObjectURL(preview.value))
</script>

<template>
  <div class="mx-auto max-w-xl space-y-6">
    <div>
      <h1 class="font-serif text-3xl font-semibold text-highlighted">Uslikaj račun</h1>
      <p class="mt-1 text-toned">Svaki potrošeni euro u trgovini donosi <b>{{ perEuro }} bodova</b>.</p>
    </div>

    <input ref="camera" type="file" accept="image/*" capture="environment" class="hidden" @change="onFile" />
    <input ref="gallery" type="file" accept="image/*" class="hidden" @change="onFile" />

    <!-- Done -->
    <div v-if="submitted" class="rounded-3xl bg-white p-8 text-center ring ring-default">
      <span class="mx-auto flex size-16 items-center justify-center rounded-full bg-success/10 text-success">
        <UIcon name="i-lucide-check" class="size-8" />
      </span>
      <h2 class="mt-4 text-2xl font-semibold text-highlighted">Račun je predan!</h2>
      <p class="mt-2 text-toned">
        Nakon provjere dobivate najmanje <b>{{ formatPoints(submitted.points) }} bodova</b>
        (uz akcije i više). Javit ćemo vam obavijest čim bodovi sjednu.
      </p>
      <div class="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <UButton class="rounded-full" icon="i-lucide-camera" label="Uslikaj još jedan" @click="reset" />
        <UButton to="/club/racuni" color="neutral" variant="outline" class="rounded-full" label="Moji računi" />
      </div>
    </div>

    <!-- Pick a photo -->
    <div v-else-if="!photo" class="space-y-4">
      <button
        type="button"
        class="flex w-full flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-primary/40 bg-white px-6 py-14 text-center transition hover:border-primary"
        :disabled="reading"
        @click="cameraInput?.click()"
      >
        <span class="flex size-20 items-center justify-center rounded-full bg-primary text-inverted shadow-lg">
          <UIcon :name="reading ? 'i-lucide-loader-circle' : 'i-lucide-camera'" class="size-9" :class="{ 'animate-spin': reading }" />
        </span>
        <span class="text-lg font-semibold text-highlighted">{{ reading ? 'Čitamo račun…' : 'Uslikaj fiskalni račun' }}</span>
        <span class="max-w-xs text-sm text-muted">Neka cijeli račun i QR kod na dnu budu vidljivi i oštri.</span>
      </button>
      <UButton block color="neutral" variant="outline" size="lg" class="rounded-full" icon="i-lucide-image" label="Odaberi iz galerije" @click="galleryInput?.click()" />

      <ul class="space-y-2 rounded-2xl bg-white p-5 text-sm text-toned ring ring-default">
        <li class="flex gap-2"><UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-success" /> Vrijede računi iz trgovine American Food Store Zadar.</li>
        <li class="flex gap-2"><UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-success" /> Račun predajte u roku od {{ maxAge }} dana od kupnje.</li>
        <li class="flex gap-2"><UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-success" /> Svaki račun može se predati samo jednom.</li>
      </ul>
    </div>

    <!-- Confirm details -->
    <div v-else class="space-y-5">
      <div class="relative overflow-hidden rounded-3xl bg-white ring ring-default">
        <img :src="preview!" alt="Fotografija računa" class="max-h-96 w-full object-contain" />
        <UButton
          icon="i-lucide-rotate-ccw"
          label="Nova fotografija"
          color="neutral"
          variant="solid"
          size="sm"
          class="absolute top-3 right-3 rounded-full"
          @click="cameraInput?.click()"
        />
      </div>

      <UAlert
        v-if="qrFound"
        color="success"
        variant="subtle"
        icon="i-lucide-scan-qr-code"
        title="QR kod s računa je očitan"
        description="Provjerite iznos i vrijeme kupnje."
      />
      <UAlert
        v-else
        color="warning"
        variant="subtle"
        icon="i-lucide-scan-line"
        title="QR kod nismo uspjeli očitati"
        description="Upišite ukupan iznos i vrijeme s računa. Ako je moguće, uslikajte račun ponovno tako da QR kod bude oštar."
      />

      <div class="grid gap-4 rounded-2xl bg-white p-5 ring ring-default sm:grid-cols-2">
        <UFormField label="Ukupan iznos računa" required>
          <UInputNumber
            v-model="form.amount"
            :min="0.01"
            :step="0.01"
            :format-options="{ style: 'currency', currency: 'EUR' }"
            size="lg"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Datum i vrijeme kupnje" required>
          <UInput v-model="form.purchasedAt" type="datetime-local" :max="now" size="lg" class="w-full" />
        </UFormField>
      </div>

      <UButton
        block
        size="xl"
        class="rounded-full"
        icon="i-lucide-send"
        :loading="submitting"
        :disabled="!canSubmit"
        :label="form.amount ? `Predaj račun · ${formatPoints(Math.floor(form.amount * perEuro))} bodova` : 'Predaj račun'"
        @click="submit"
      />
    </div>
  </div>
</template>
