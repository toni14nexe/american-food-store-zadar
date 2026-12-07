// The till screen: staff and admins.
export default defineNuxtRouteMiddleware(async () => {
  const userStore = useUserStore()
  if (!userStore.isStaffLogged) return navigateTo('/backoffice/prijava')
  if (import.meta.server) return
  try {
    const { data } = await useNuxtApp().$axios.post('/auth/refresh')
    userStore.setSession(data)
  } catch {
    userStore.logout()
    return navigateTo('/backoffice/prijava')
  }
})
