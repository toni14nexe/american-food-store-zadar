import { defineEventHandler } from 'h3'
import { requireAuthUser, signAuthToken } from '~/server/utils/auth'

// The auth middleware has already verified the token and loaded the account
// (active, verified, current role), so no further database query is needed.
export default defineEventHandler(event => {
  const { userId, role } = requireAuthUser(event)
  return { token: signAuthToken({ id: userId, role }), role }
})
