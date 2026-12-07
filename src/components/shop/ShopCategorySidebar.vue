<script setup lang="ts">
const props = defineProps<{
  active?: string
  /** Borderless, full-height variant used inside the mobile sheet. */
  plain?: boolean
}>()

const categoriesStore = useCategoriesStore()
const filter = ref('')
const list = useTemplateRef<HTMLUListElement>('list')

// Keep the selected category visible when it is far down the list.
onMounted(() => {
  const current = list.value?.querySelector<HTMLElement>('[aria-current="page"]')
  if (current && list.value) list.value.scrollTop = current.offsetTop - list.value.clientHeight / 2
})

const isActive = (name?: string) =>
  name ? props.active?.toLowerCase() === name.toLowerCase() : !props.active

const visible = computed(() => {
  const term = filter.value.trim().toLowerCase()
  return term
    ? categoriesStore.categories.filter(c => c.name.toLowerCase().includes(term))
    : categoriesStore.categories
})
</script>

<template>
  <nav
    aria-label="Kategorije proizvoda"
    class="flex flex-col overflow-hidden"
    :class="plain ? 'h-full' : 'max-h-[calc(100dvh-var(--ui-header-height)-3rem)] rounded-2xl bg-white ring ring-default'"
  >
    <div class="border-b border-default" :class="plain ? 'px-0 pt-1 pb-4' : 'p-4'">
      <p v-if="!plain" class="font-serif text-lg font-semibold text-highlighted">Kategorije</p>
      <UInput
        v-if="categoriesStore.categories.length > 8"
        v-model="filter"
        icon="i-lucide-search"
        placeholder="Pronađi kategoriju…"
        :size="plain ? 'lg' : 'sm'"
        class="w-full"
        :class="{ 'mt-3': !plain }"
        aria-label="Pronađi kategoriju"
      />
    </div>

    <ul ref="list" class="relative flex-1 space-y-0.5 overflow-y-auto p-2">
      <li v-if="!filter">
        <NuxtLink
          to="/webshop"
          class="flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium transition"
          :class="isActive() ? 'bg-primary text-inverted' : 'text-toned hover:bg-muted hover:text-highlighted'"
          :aria-current="isActive() ? 'page' : undefined"
        >
          <span
            class="flex size-9 shrink-0 items-center justify-center rounded-lg"
            :class="isActive() ? 'bg-white/15' : 'bg-muted'"
          >
            <UIcon name="i-lucide-store" class="size-4.5" />
          </span>
          Svi proizvodi
        </NuxtLink>
      </li>

      <li v-for="category in visible" :key="category.id">
        <NuxtLink
          :to="categoryPath(category.name)"
          class="group flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium transition"
          :class="isActive(category.name) ? 'bg-primary text-inverted' : 'text-toned hover:bg-muted hover:text-highlighted'"
          :aria-current="isActive(category.name) ? 'page' : undefined"
        >
          <span class="size-9 shrink-0 overflow-hidden rounded-lg bg-muted ring ring-default">
            <img
              v-if="category.image"
              :src="cldImage(category.image, 80)"
              alt=""
              width="36"
              height="36"
              loading="lazy"
              class="size-full object-cover transition group-hover:scale-110"
            />
            <UIcon v-else name="i-lucide-tag" class="m-2.5 size-4" />
          </span>
          <span class="min-w-0 flex-1 truncate">{{ category.name }}</span>
          <UIcon
            v-if="isActive(category.name)"
            name="i-lucide-check"
            class="size-4 shrink-0"
          />
        </NuxtLink>
      </li>

      <li v-if="!visible.length" class="px-3 py-6 text-center text-sm text-muted">
        Nema kategorije „{{ filter }}”.
      </li>
    </ul>
  </nav>
</template>
