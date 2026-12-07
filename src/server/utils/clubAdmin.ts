import { createError } from 'h3'

const bad = (message: string) => createError({ statusCode: 400, message })

export const text = (value: unknown, max: number, required = false, label = 'Polje') => {
  const v = typeof value === 'string' ? value.trim() : ''
  if (required && !v) throw bad(`${label} je obavezno`)
  if (v.length > max) throw bad(`${label} je predugačko`)
  return v || null
}

export const int = (value: unknown, min: number, max: number, label: string) => {
  const n = Number(value)
  if (!Number.isInteger(n) || n < min || n > max) throw bad(`${label}: unesite cijeli broj od ${min} do ${max}`)
  return n
}

export const date = (value: unknown, label: string, required = false) => {
  if (value === null || value === undefined || value === '') {
    if (required) throw bad(`${label} je obavezan`)
    return null
  }
  const d = new Date(String(value))
  if (Number.isNaN(d.getTime())) throw bad(`${label} nije ispravan`)
  return d
}

const imageUrl = (value: unknown) => {
  const v = text(value, 500)
  if (v && !v.startsWith('https://')) throw bad('Neispravna slika')
  return v
}

export function parseReward(body: any) {
  const availableFrom = date(body?.availableFrom, 'Početak dostupnosti')
  const availableTo = date(body?.availableTo, 'Kraj dostupnosti')
  if (availableFrom && availableTo && availableTo < availableFrom)
    throw bad('Kraj dostupnosti je prije početka')
  return {
    title: text(body?.title, 120, true, 'Naziv')!,
    description: text(body?.description, 1000),
    image: imageUrl(body?.image),
    points: int(body?.points, 1, 1_000_000, 'Bodovi'),
    active: body?.active !== false,
    sortOrder: body?.sortOrder === undefined ? 0 : int(body.sortOrder, -1000, 1000, 'Redoslijed'),
    availableFrom,
    availableTo
  }
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

export function parsePromotion(body: any) {
  const kind = body?.kind
  if (!['multiplier', 'bonus', 'info'].includes(kind)) throw bad('Odaberite vrstu akcije')
  const startsAt = date(body?.startsAt, 'Početak', true)!
  const endsAt = date(body?.endsAt, 'Kraj', true)!
  if (endsAt <= startsAt) throw bad('Kraj akcije mora biti nakon početka')

  const weekdays = Array.isArray(body?.weekdays)
    ? [...new Set<number>(body.weekdays.map(Number))].filter(d => Number.isInteger(d) && d >= 0 && d <= 6)
    : []
  const startTime = body?.startTime ? String(body.startTime) : null
  const endTime = body?.endTime ? String(body.endTime) : null
  if ((startTime && !TIME.test(startTime)) || (endTime && !TIME.test(endTime)))
    throw bad('Vrijeme unesite u obliku SS:MM')
  if (startTime && endTime && endTime <= startTime) throw bad('Kraj vremena mora biti nakon početka')

  let multiplier: number | null = null
  let bonusPoints: number | null = null
  let minAmount: number | null = null
  if (kind === 'multiplier') {
    multiplier = Number(body?.multiplier)
    if (!(multiplier > 1 && multiplier <= 10)) throw bad('Množitelj mora biti između 1 i 10 (npr. 2 za dvostruke bodove)')
  }
  if (kind === 'bonus') {
    bonusPoints = int(body?.bonusPoints, 1, 100_000, 'Bonus bodovi')
    if (body?.minAmount !== null && body?.minAmount !== undefined && body?.minAmount !== '') {
      minAmount = Number(body.minAmount)
      if (!(minAmount > 0)) throw bad('Minimalni iznos mora biti veći od 0')
    }
  }

  return {
    title: text(body?.title, 120, true, 'Naziv')!,
    description: text(body?.description, 1000),
    image: imageUrl(body?.image),
    kind,
    multiplier,
    bonusPoints,
    minAmount,
    weekdays,
    startTime,
    endTime,
    startsAt,
    endsAt,
    active: body?.active !== false
  }
}
