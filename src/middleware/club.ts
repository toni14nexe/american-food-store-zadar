// Pages of the member app. Guests are sent to the sign-in page and back.
export default defineNuxtRouteMiddleware(to => {
  if (!useUserStore().isLoggedIn)
    return navigateTo({ path: '/club/prijava', query: { redirect: to.fullPath } })
})
