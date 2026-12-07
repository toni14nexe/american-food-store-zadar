import { createError, type H3Event } from 'h3'
import jwt from 'jsonwebtoken'

export type AuthUser = { userId: string; role: string }

// Members stay signed in on their phone; staff for a shift; admins briefly
// (the backoffice refreshes the token on every navigation).
const TOKEN_TTL: Record<string, jwt.SignOptions['expiresIn']> = {
  admin: '2h',
  staff: '12h',
  user: '30d'
}

/** The JWT secret; refuses to run with a missing or placeholder secret. */
export function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 16)
    throw createError({ statusCode: 500, message: 'Server auth is not configured' })
  return secret
}

export function signAuthToken(user: { id: string; role: string | null }) {
  const role = user.role ?? 'user'
  return jwt.sign({ userId: user.id, role }, getJwtSecret(), {
    expiresIn: TOKEN_TTL[role] ?? TOKEN_TTL.user
  })
}

/** Verifies a bearer token; returns null for a missing, forged or expired one. */
export function verifyAuthToken(token: string | undefined): AuthUser | null {
  if (!token) return null
  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] })
    if (typeof decoded !== 'object' || typeof decoded.userId !== 'string') return null
    return { userId: decoded.userId, role: String(decoded.role ?? 'user') }
  } catch {
    return null
  }
}

/** The authenticated user set by the auth middleware, or a 401. */
export function requireAuthUser(event: H3Event): AuthUser {
  const user = event.context.user as AuthUser | undefined
  if (!user) throw createError({ statusCode: 401, message: 'Unauthorized' })
  return user
}
