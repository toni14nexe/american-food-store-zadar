/** Seconds until a JWT expires (0 for a missing or malformed token). Not a security check. */
export function tokenSecondsLeft(token: string | null | undefined) {
  try {
    const part = token!.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(part)) as { exp?: number }
    return exp ? exp - Date.now() / 1000 : 0
  } catch {
    return 0
  }
}

const REFRESH_WHEN_LEFT = 30 * 60
let refreshing: Promise<void> | null = null

/**
 * Keeps a backoffice session alive without slowing navigation: a token that
 * is still valid for a while needs no request at all; one that expires soon
 * is renewed in the background. Returns false when the session has ended.
 */
export function keepSessionFresh() {
  const userStore = useUserStore()
  const left = tokenSecondsLeft(userStore.token)
  if (left <= 15) return false
  if (left > REFRESH_WHEN_LEFT || refreshing) return true

  const { $axios } = useNuxtApp()
  refreshing = $axios
    .post('/auth/refresh')
    .then(({ data }) => userStore.setSession(data))
    .catch(() => {}) // a rejected token is handled by the axios interceptor
    .finally(() => (refreshing = null))
  return true
}
