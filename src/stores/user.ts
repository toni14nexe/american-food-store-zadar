import { defineStore } from 'pinia'

// The cookie outlives the token; the server decides when a token expires
// (members 30 days, staff 12 h, admins 2 h with refresh on navigation).
const COOKIE_OPTIONS = {
  maxAge: 60 * 60 * 24 * 30,
  secure: true,
  sameSite: 'lax' as const
}

export const useUserStore = defineStore('user', () => {
  // Exposed as computeds, not refs, so Pinia keeps them out of the state it
  // serialises into the server-rendered HTML: the token never appears in a
  // page (which could be cached), and the browser reads its own cookie.
  const tokenCookie = useCookie<string | null>('bearer_token', COOKIE_OPTIONS)
  const roleCookie = useCookie<string | null>('role', COOKIE_OPTIONS)
  const token = computed({
    get: () => tokenCookie.value,
    set: value => (tokenCookie.value = value)
  })
  const role = computed({
    get: () => roleCookie.value,
    set: value => (roleCookie.value = value)
  })

  const isLoggedIn = computed(() => !!token.value)
  const isAdminLogged = computed(() => !!token.value && role.value === 'admin')
  const isStaffLogged = computed(
    () => !!token.value && (role.value === 'staff' || role.value === 'admin')
  )

  function setSession(data: { token: string; role: string | null }) {
    token.value = data.token
    role.value = data.role ?? 'user'
  }

  function logout() {
    token.value = null
    role.value = null
  }

  return { token, role, isLoggedIn, isAdminLogged, isStaffLogged, setSession, logout }
})
