import { defineStore } from 'pinia'

// The cookie outlives the token; the server decides when a token expires
// (members 30 days, staff 12 h, admins 2 h with refresh on navigation).
const COOKIE_OPTIONS = {
  maxAge: 60 * 60 * 24 * 30,
  secure: true,
  sameSite: 'lax' as const
}

export const useUserStore = defineStore('user', () => {
  const token = useCookie<string | null>('bearer_token', COOKIE_OPTIONS)
  const role = useCookie<string | null>('role', COOKIE_OPTIONS)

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
