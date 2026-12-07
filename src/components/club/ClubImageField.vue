<script setup lang="ts">
// Image picker that uploads to Cloudinary and stores the resulting URL.
const model = defineModel<string | null>({ default: null })
const props = defineProps<{ folder: string }>()
const { upload } = useCloudinaryUpload()
const input = useTemplateRef<HTMLInputElement>('input')
const uploading = ref(false)

async function onFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  ;(event.target as HTMLInputElement).value = ''
  if (!file) return
  uploading.value = true
  try {
    model.value = await upload(await compressImage(file, 1200, 0.85), 'image', props.folder)
  } finally {
    uploading.value = false
  }
}
</script>

<template>
  <div class="flex items-center gap-3">
    <input ref="input" type="file" accept="image/*" class="hidden" @change="onFile" />
    <img v-if="model" :src="cldImage(model, 200)" alt="" class="size-20 rounded-lg object-cover ring ring-default" />
    <div v-else class="flex size-20 items-center justify-center rounded-lg bg-muted"><UIcon name="i-lucide-image" class="size-6 text-muted" /></div>
    <div class="flex flex-col gap-1">
      <UButton size="sm" color="neutral" variant="outline" :loading="uploading" :label="model ? 'Promijeni sliku' : 'Dodaj sliku'" @click="input?.click()" />
      <UButton v-if="model" size="sm" color="error" variant="ghost" label="Ukloni" @click="model = null" />
    </div>
  </div>
</template>
