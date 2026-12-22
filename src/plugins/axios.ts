import axios from 'axios'

export default defineNuxtPlugin(nuxtApp => {
  const config = useRuntimeConfig()
  const userStore = useUserStore()

  const apiClient = axios.create({
    baseURL: config.public.axiosApiBaseUrl || '/api',
    headers: { 'Content-Type': 'application/json' }
  })

  apiClient.interceptors.request.use(request => {
    if (userStore.token)
      request.headers.authorization = `Bearer ${userStore.token}`
    return request
  })

  function showErrorToast(description: string, status?: number) {
    if (!import.meta.client) return
    nuxtApp.runWithContext(() =>
      useToast().add({
        title: status ? `Greška ${status}` : 'Greška',
        description,
        color: 'error',
        icon: 'i-lucide-circle-alert'
      })
    )
  }

  // These endpoints answer with messages written for the visitor.
  const CUSTOMER_FACING = ['/order', '/checkout', '/contact/email', '/club/', '/discount/']

  // Reads are retried a couple of times on network errors and on the
  // "temporarily unavailable" answers a cold or busy server can give.
  const RETRY_STATUSES = [502, 503, 504]
  const MAX_RETRIES = 2

  apiClient.interceptors.response.use(
    response => response,
    async error => {
      const status: number | undefined = error.response?.status
      const message: string | undefined = error.response?.data?.message
      const config = error.config as (typeof error.config & { _retries?: number }) | undefined

      const isRead = !config?.method || config.method.toLowerCase() === 'get'
      const transient = !error.response || RETRY_STATUSES.includes(status!)
      if (config && isRead && transient && error.code !== 'ERR_CANCELED' && (config._retries ?? 0) < MAX_RETRIES) {
        config._retries = (config._retries ?? 0) + 1
        await new Promise(resolve => setTimeout(resolve, 400 * config._retries!))
        return apiClient(config)
      }

      // Messages the server wrote for people (see server/utils/dbError.ts).
      if (message && error.response?.data?.data?.userMessage) {
        showErrorToast(message, status)
        return Promise.reject(error)
      }

      const customerFacing =
        !!message && CUSTOMER_FACING.some(path => error.config?.url?.startsWith(path))

      if (customerFacing && status && [400, 402, 404, 409, 429].includes(status)) {
        showErrorToast(message!, status)
        return Promise.reject(error)
      }

      switch (status) {
        case 400:
          showErrorToast('Neispravan zahtjev: provjerite svoj unos i pokušajte ponovno.', status)
          break
        case 401:
        case 403:
          if (message === 'Invalid email or password')
            showErrorToast('Netočni podaci za prijavu.', status)
          else if (message === 'Account is not verified yet') break
          else {
            showErrorToast(
              'Sesija je istekla ili nemate ovlasti. Prijavite se ponovno.',
              status
            )
            userStore.logout()
            if (import.meta.client && location.pathname.startsWith('/backoffice'))
              nuxtApp.runWithContext(() => navigateTo('/backoffice/prijava'))
            else if (import.meta.client && location.pathname.startsWith('/club'))
              nuxtApp.runWithContext(() =>
                navigateTo({ path: '/club/prijava', query: { redirect: location.pathname } })
              )
          }
          break
        case 404:
          showErrorToast('Traženi podatak nije pronađen.', status)
          break
        case 500:
          showErrorToast('Pogreška poslužitelja. Pokušajte ponovno.', status)
          break
        default:
          showErrorToast(
            'Došlo je do neočekivane pogreške. Pokušajte ponovno kasnije.',
            status
          )
      }

      console.error('API Error:', error.response?.data ?? error.message)
      return Promise.reject(error)
    }
  )

  return { provide: { axios: apiClient } }
})
