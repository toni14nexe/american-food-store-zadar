// The till screen: staff and admins.
export default defineNuxtRouteMiddleware(() => {
  const userStore = useUserStore()
  if (!userStore.isStaffLogged) return navigateTo('/backoffice/prijava')
  if (import.meta.server) return

  if (!keepSessionFresh()) {
    userStore.logout()
    return navigateTo('/backoffice/prijava')
  }
})
