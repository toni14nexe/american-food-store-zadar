// Protects backoffice pages. The JWT is renewed in the background shortly
// before it expires, so an active admin session does not end mid-work and
// navigation never waits for the server.
export default defineNuxtRouteMiddleware(() => {
  const userStore = useUserStore()
  if (!userStore.isAdminLogged) return navigateTo('/backoffice/prijava')
  if (import.meta.server) return

  if (!keepSessionFresh()) {
    userStore.logout()
    return navigateTo('/backoffice/prijava')
  }
})
