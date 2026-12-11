<script setup lang="ts">
import type { Product, ProductListResponse } from '~/types/webshop'

definePageMeta({ key: route => route.path })

const route = useRoute()
const cart = useCartStore()
const toast = useToast()
const productId = String(route.params.productId)

const { data: product } = await useFetch<Product>(`/api/product/${productId}`, {
  key: `product-${productId}`
})

if (!product.value)
  throw createError({ statusCode: 404, statusMessage: 'Proizvod nije pronađen', fatal: true })

// One URL per product: redirect old/incorrect category slugs to the canonical one.
const canonicalPath = productPath(product.value)
if (decodeURIComponent(route.path) !== decodeURIComponent(canonicalPath))
  await navigateTo(canonicalPath, { redirectCode: 301 })

const p = product.value
const categoryName = p.productCategory?.name ?? ''
const available = p.available !== false
const media = [...(p.images ?? []), ...(p.videos ?? [])]
const description = excerpt(plainText(p.description), 158)
const descriptionHtml = String(p.description ?? '').replace(/&nbsp;/g, ' ')

const { data: related } = await useFetch<ProductListResponse>('/api/product', {
  key: `related-${productId}`,
  query: { categoryName, perPage: 5, page: 1, sortBy: 'newest' },
  transform: res => ({
    ...res,
    products: res.products.filter(item => item.id !== p.id).slice(0, 4)
  })
})

const quantity = ref(1)
const activeIndex = ref(0)
const carousel = useTemplateRef('carousel')

function selectMedia(index: number) {
  activeIndex.value = index
  carousel.value?.emblaApi?.scrollTo(index)
}

function isVideo(url: string) {
  return url.includes('/video/') || /\.(mp4|webm|mov)$/i.test(url)
}

function addToCart() {
  cart.add(
    {
      id: p.id,
      name: p.name,
      price: finalPrice(p),
      image: p.images?.[0],
      url: canonicalPath
    },
    quantity.value
  )
  toast.add({
    title: 'Dodano u košaricu',
    description: `${quantity.value} × ${p.name}`,
    icon: 'i-lucide-shopping-bag',
    color: 'success',
    actions: [{ label: 'Na blagajnu', to: '/kosarica', color: 'neutral', variant: 'outline' }]
  })
  quantity.value = 1
}

const shareUrl = computed(() =>
  import.meta.client ? window.location.href : ''
)

useSeoMeta({
  title: `${p.name} – ${categoryName}`,
  description: description || `${p.name} – američki proizvod iz ponude American Food Store Zadar.`,
  ogTitle: p.name,
  ogDescription: description,
  ogType: 'product' as any,
  ogImage: p.images?.[0] ? { url: cldImage(p.images[0], 1200), alt: p.name } : undefined
})

useHead({
  meta: [
    { property: 'product:price:amount', content: finalPrice(p).toFixed(2) },
    { property: 'product:price:currency', content: 'EUR' },
    { property: 'product:availability', content: available ? 'in stock' : 'out of stock' }
  ]
})

useSchemaOrg([
  defineProduct({
    name: p.name,
    description: description || p.name,
    image: (p.images ?? []).map(image => cldImage(image, 1200)),
    sku: p.id,
    category: categoryName,
    offers: {
      price: finalPrice(p).toFixed(2),
      priceCurrency: 'EUR',
      availability: available ? 'InStock' : 'OutOfStock',
      url: canonicalPath,
      itemCondition: 'NewCondition'
    }
  })
])
</script>

<template>
  <div>
    <UContainer class="max-w-7xl pt-6 pb-16 sm:pt-8">
      <AppBreadcrumbs
        :items="[
          { label: 'Trgovina', to: '/webshop' },
          { label: categoryName, to: categoryPath(categoryName) },
          { label: p.name }
        ]"
        class="mb-6"
      />

      <div class="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <!-- GALLERY -->
        <div class="lg:sticky lg:top-24 lg:self-start">
          <div class="overflow-hidden rounded-3xl bg-white ring ring-default">
            <UCarousel
              v-if="media.length"
              ref="carousel"
              v-slot="{ item, index }"
              :items="media"
              :arrows="media.length > 1"
              :dots="media.length > 1"
              :prev="{ color: 'neutral', variant: 'outline', class: 'bg-white' }"
              :next="{ color: 'neutral', variant: 'outline', class: 'bg-white' }"
              class="w-full"
              :ui="{ dots: 'bottom-4', controls: 'absolute inset-x-12 top-1/2', prev: 'start-0 sm:-start-8', next: 'end-0 sm:-end-8' }"
              @select="activeIndex = $event"
            >
              <video
                v-if="isVideo(item)"
                :src="item"
                controls
                preload="metadata"
                class="aspect-square w-full bg-black object-contain"
              />
              <img
                v-else
                :src="cldImage(item, 1000)"
                :alt="index === 0 ? p.name : `${p.name} – slika ${index + 1}`"
                width="1000"
                height="1000"
                :loading="index === 0 ? 'eager' : 'lazy'"
                :fetchpriority="index === 0 ? 'high' : 'auto'"
                class="aspect-square w-full object-contain p-6"
              />
            </UCarousel>
            <div v-else class="flex aspect-square items-center justify-center text-dimmed">
              <UIcon name="i-lucide-image-off" class="size-14" />
            </div>
          </div>

          <div v-if="media.length > 1" class="mt-4 flex gap-3 overflow-x-auto pb-1">
            <button
              v-for="(item, index) in media"
              :key="item"
              type="button"
              class="size-20 shrink-0 overflow-hidden rounded-xl bg-white ring-2 transition"
              :class="index === activeIndex ? 'ring-primary' : 'ring-transparent opacity-70 hover:opacity-100'"
              :aria-label="`Prikaži medij ${index + 1}`"
              @click="selectMedia(index)"
            >
              <div v-if="isVideo(item)" class="flex size-full items-center justify-center bg-brand-900 text-white">
                <UIcon name="i-lucide-play" class="size-6" />
              </div>
              <img v-else :src="cldImage(item, 160)" alt="" loading="lazy" class="size-full object-contain p-1" />
            </button>
          </div>
        </div>

        <!-- INFO -->
        <div>
          <UBadge :to="categoryPath(categoryName)" color="neutral" variant="subtle" class="rounded-full">
            {{ categoryName }}
          </UBadge>
          <h1 class="mt-3 text-3xl leading-tight font-semibold text-highlighted sm:text-4xl">
            {{ p.name }}
          </h1>

          <div class="mt-6 flex flex-wrap items-end justify-between gap-4">
            <ShopPrice :product="p" size="lg" />
            <UBadge
              v-if="discountPercent(p) > 0"
              color="secondary"
              size="lg"
              class="rounded-full"
              icon="i-lucide-percent"
            >
              Ušteda {{ discountPercent(p) }}%
            </UBadge>
          </div>

          <div class="mt-4">
            <UBadge v-if="available" color="success" variant="subtle" icon="i-lucide-circle-check" class="rounded-full">
              Dostupno
            </UBadge>
            <UBadge v-else color="error" variant="subtle" icon="i-lucide-circle-x" class="rounded-full">
              Trenutno nedostupno
            </UBadge>
          </div>

          <div v-if="available" class="mt-8 flex flex-wrap gap-3">
            <UInputNumber
              v-model="quantity"
              :min="1"
              :max="99"
              size="xl"
              aria-label="Količina"
              class="w-36"
              :ui="{ base: 'bg-white' }"
            />
            <UButton
              size="xl"
              icon="i-lucide-shopping-bag"
              class="flex-1 justify-center rounded-full sm:flex-none sm:px-10"
              @click="addToCart"
            >
              Dodaj u košaricu
            </UButton>
          </div>
          <UAlert
            v-else
            class="mt-8"
            color="neutral"
            variant="subtle"
            icon="i-lucide-info"
            title="Proizvod trenutno nije dostupan"
            description="Javite nam se ako vas zanima kada će ponovno biti na stanju."
            :actions="[{ label: 'Kontakt', to: '/kontakt', color: 'neutral', variant: 'outline' }]"
          />

          <ul class="mt-8 grid gap-3 sm:grid-cols-3">
            <li class="rounded-2xl bg-white p-4 ring ring-default">
              <UIcon name="i-lucide-package" class="size-5 text-primary" />
              <p class="mt-2 text-sm font-semibold text-highlighted">Besplatna dostava</p>
              <p class="text-xs text-muted">Do 10 km od Zadra uvijek, iznad {{ FREE_SHIPPING_FROM }} € cijela Hrvatska</p>
            </li>
            <li class="rounded-2xl bg-white p-4 ring ring-default">
              <UIcon name="i-lucide-store" class="size-5 text-primary" />
              <p class="mt-2 text-sm font-semibold text-highlighted">Osobno preuzimanje</p>
              <p class="text-xs text-muted">Besplatno, City Galleria Zadar</p>
            </li>
            <li class="rounded-2xl bg-white p-4 ring ring-default">
              <UIcon name="i-lucide-credit-card" class="size-5 text-primary" />
              <p class="mt-2 text-sm font-semibold text-highlighted">Sigurno plaćanje</p>
              <p class="text-xs text-muted">Kartice putem Stripe sustava</p>
            </li>
          </ul>

          <section v-if="descriptionHtml" class="mt-10">
            <h2 class="mb-4 text-xl font-semibold text-highlighted">Opis proizvoda</h2>
            <div class="rich-text" v-html="descriptionHtml" />
          </section>

          <div class="mt-10 flex flex-wrap gap-2 border-t border-default pt-6">
            <UButton
              :to="`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`"
              target="_blank"
              rel="noopener"
              icon="i-simple-icons-facebook"
              color="neutral"
              variant="outline"
              class="rounded-full bg-white"
            >
              Podijeli
            </UButton>
            <UButton
              icon="i-lucide-link"
              color="neutral"
              variant="outline"
              class="rounded-full bg-white"
              @click="copyToClipboard(shareUrl, true)"
            >
              Kopiraj link
            </UButton>
          </div>
        </div>
      </div>
    </UContainer>

    <section v-if="related?.products.length" class="bg-muted/60 py-14 sm:py-16">
      <UContainer class="max-w-7xl">
        <h2 class="mb-8 text-2xl font-semibold text-highlighted sm:text-3xl">
          Iz iste kategorije
        </h2>
        <ShopProductGrid :products="related.products" />
      </UContainer>
    </section>
  </div>
</template>
