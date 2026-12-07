import { createError, isError } from 'h3'

/**
 * Turns a database error into an HTTP error with a message the backoffice can
 * show, instead of a bare 500. HTTP errors pass through unchanged.
 */
export function toHttpError(error: unknown, fallback = 'Spremanje nije uspjelo') {
  if (isError(error)) return error
  const e = error as { code?: string; errorCode?: string; message?: string }
  const code = e?.code ?? e?.errorCode

  switch (code) {
    case 'P2002':
      return userError(409, 'Zapis s tim nazivom već postoji')
    case 'P2003':
      return userError(400, 'Povezani zapis (npr. kategorija) ne postoji')
    case 'P2025':
      return userError(404, 'Zapis nije pronađen')
    case 'P1001':
    case 'P1002':
    case 'P1017':
    case 'P2024':
      return userError(503, 'Baza podataka je trenutno zauzeta. Pokušajte ponovno za nekoliko sekundi.')
  }

  console.error(fallback, error)
  return userError(500, `${fallback}. Pokušajte ponovno.`)
}

/** An HTTP error whose message the frontend shows as is (see plugins/axios.ts). */
export function userError(statusCode: number, message: string) {
  return createError({ statusCode, message, data: { userMessage: true } })
}
