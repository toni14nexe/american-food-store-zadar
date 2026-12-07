<script setup lang="ts">
import type { Product } from '~/types/webshop'

const props = withDefaults(
  defineProps<{ product: Product; eager?: boolean }>(),
  { eager: false }
)

const cart = useCartStore()
const toast = useToast()

const url = computed(() => productPath(props.product))
const image = computed(() => props.product.images?.[0])
const discount = computed(() => discountPercent(props.product))
const available = computed(() => props.product.available !== false)

function addToCart() {
  cart.add({
    id: props.product.id,
    name: props.product.name,
    price: finalPrice(props.product),
    image: image.value,
    url: url.value
  })
  toast.add({
    title: 'Dodano u košaricu',
    description: props.product.name,
    icon: 'i-lucide-shopping-bag',
    color: 'success',
    actions: [{ label: 'Košarica', to: '/kosarica', color: 'neutral', variant: 'outline' }]
  })
}
</script>

<template>
  <article
    class="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-elevated ring ring-default transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-accented"
  >
    <NuxtLink
      :to="url"
      class="relative block aspect-square overflow-hidden bg-muted"
      tabindex="-1"
      aria-hidden="true"
    >
      <img
        v-if="image"
        :src="cldImage(image, 600)"
        :alt="product.name"
        width="600"
        height="600"
        :loading="eager ? 'eager' : 'lazy'"
        decoding="async"
        class="size-full object-contain p-3 transition duration-500 group-hover:scale-105"
      />
      <div v-else class="flex size-full items-center justify-center text-dimmed">
        <UIcon name="i-lucide-image-off" class="size-10" />
      </div>

      <div class="absolute top-3 left-3 flex flex-col items-start gap-1.5">
        <UBadge v-if="discount > 0" color="secondary" variant="solid" class="rounded-full">
          -{{ discount }}%
        </UBadge>
        <UBadge v-if="!available" color="neutral" variant="solid" class="rounded-full">
          Nedostupno
        </UBadge>
      </div>
    </NuxtLink>

    <div class="flex flex-1 flex-col gap-3 p-4">
      <div class="flex-1">
        <p class="mb-1 text-xs font-semibold tracking-wider text-muted uppercase">
          {{ product.productCategory?.name }}
        </p>
        <h3 class="font-sans text-[15px] leading-snug font-semibold text-highlighted">
          <NuxtLink :to="url" class="line-clamp-2 after:absolute after:inset-0 after:content-['']">
            {{ product.name }}
          </NuxtLink>
        </h3>
      </div>

      <div class="flex items-end justify-between gap-2">
        <ShopPrice :product="product" />
        <UButton
          v-if="available"
          icon="i-lucide-plus"
          :aria-label="`Dodaj ${product.name} u košaricu`"
          class="relative z-10 rounded-full"
          @click.prevent="addToCart"
        />
      </div>
    </div>
  </article>
</template>
