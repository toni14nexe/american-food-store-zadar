<script setup lang="ts">
// Guests see the programme's landing page (indexed, in the site layout);
// signed-in members see their dashboard in the app layout.
definePageMeta({ layout: false })
const userStore = useUserStore()
</script>

<template>
  <NuxtLayout v-if="userStore.isLoggedIn" name="club">
    <ClubDashboard />
  </NuxtLayout>
  <NuxtLayout v-else name="default">
    <ClubLanding />
  </NuxtLayout>
</template>
