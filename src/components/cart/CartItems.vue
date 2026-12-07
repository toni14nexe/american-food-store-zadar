<script setup lang="ts">
withDefaults(defineProps<{ readonly?: boolean }>(), { readonly: false })

const cart = useCartStore()
</script>

<template>
  <ul class="divide-y divide-default">
    <li v-for="item in cart.items" :key="item.id" class="flex gap-4 py-4 first:pt-0 last:pb-0">
      <NuxtLink
        :to="item.url || '/webshop'"
        class="size-20 shrink-0 overflow-hidden rounded-xl bg-white ring ring-default sm:size-24"
      >
        <img
          v-if="item.image"
          :src="cldImage(item.image, 200)"
          :alt="item.name"
          loading="lazy"
          class="size-full object-contain p-1.5"
        />
        <div v-else class="flex size-full items-center justify-center text-dimmed">
          <UIcon name="i-lucide-image-off" class="size-6" />
        </div>
      </NuxtLink>

      <div class="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div class="min-w-0">
          <NuxtLink :to="item.url || '/webshop'" class="line-clamp-2 font-semibold text-highlighted hover:text-primary">
            {{ item.name }}
          </NuxtLink>
          <p class="mt-0.5 text-sm text-muted">
            {{ formatPrice(item.price) }}
            <span v-if="readonly"> × {{ item.quantity }}</span>
          </p>
        </div>

        <div class="flex items-center justify-between gap-4 sm:justify-end">
          <UInputNumber
            v-if="!readonly"
            :model-value="item.quantity"
            :min="1"
            :max="99"
            size="sm"
            class="w-28"
            :aria-label="`Količina za ${item.name}`"
            :ui="{ base: 'bg-white' }"
            @update:model-value="value => cart.setQuantity(item.id, Number(value))"
          />
          <p class="w-20 text-right font-bold text-highlighted">
            {{ formatPrice(item.totalPrice) }}
          </p>
          <UButton
            v-if="!readonly"
            icon="i-lucide-trash-2"
            color="neutral"
            variant="ghost"
            size="sm"
            :aria-label="`Ukloni ${item.name}`"
            @click="cart.remove(item.id)"
          />
        </div>
      </div>
    </li>
  </ul>
</template>
