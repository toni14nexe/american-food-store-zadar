// Protects backoffice pages. The JWT is refreshed on each backoffice
// navigation so an active admin session does not expire mid-work.
export default defineNuxtRouteMiddleware(async () => {
  const userStore = useUserStore()

  if (!userStore.isAdminLogged) return navigateTo('/backoffice/prijava')

  if (import.meta.server) return

  try {
    const { $axios } = useNuxtApp()
    const { data } = await $axios.post('/auth/refresh')
    userStore.setSession(data)
  } catch {
    userStore.logout()
    return navigateTo('/backoffice/prijava')
  }
})
