<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    initialValue?: string
    size?: 'md' | 'lg' | 'xl'
    autofocus?: boolean
  }>(),
  { initialValue: '', size: 'lg', autofocus: false }
)
const emit = defineEmits<{ submitted: [] }>()

const value = ref(props.initialValue)
const toast = useToast()

watch(
  () => props.initialValue,
  newValue => (value.value = newValue)
)

function submit() {
  const query = value.value.trim()
  if (query.length < 3) {
    toast.add({
      title: 'Upišite barem 3 znaka',
      color: 'warning',
      icon: 'i-lucide-search'
    })
    return
  }
  if (query.length > 100) {
    toast.add({
      title: 'Pojam pretraživanja može imati najviše 100 znakova',
      color: 'warning'
    })
    return
  }
  emit('submitted')
  navigateTo({ path: '/pretrazivanje', query: { value: query } })
}
</script>

<template>
  <form role="search" class="w-full" @submit.prevent="submit">
    <UInput
      v-model="value"
      type="search"
      name="value"
      placeholder="Pretraži proizvode, npr. Reese's, Dr Pepper…"
      aria-label="Pretraži proizvode"
      icon="i-lucide-search"
      :size="size"
      :autofocus="autofocus"
      class="w-full"
      :ui="{ base: 'rounded-full bg-white ps-11 pe-28' }"
    >
      <template #trailing>
        <UButton
          type="submit"
          label="Traži"
          :size="size === 'xl' ? 'md' : 'sm'"
          class="rounded-full"
        />
      </template>
    </UInput>
  </form>
</template>
