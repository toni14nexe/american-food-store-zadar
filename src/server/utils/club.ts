import { createError } from 'h3'
import { prisma } from '~/server/utils/prisma'

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0]
type Db = typeof prisma | Tx

export const ZAGREB_TZ = 'Europe/Zagreb'

export async function getClubSettings(db: Db = prisma) {
  return (
    (await db.clubSettings.findUnique({ where: { id: 1 } })) ??
    (await db.clubSettings.create({ data: { id: 1 } }))
  )
}

const addMonths = (date: Date, months: number) => {
  const d = new Date(date)
  d.setMonth(d.getMonth() + months)
  return d
}

/**
 * Turns the unspent part of expired awards into "expire" entries, so the
 * history explains where the points went. Idempotent.
 */
export async function settleExpiredPoints(userId: string) {
  const now = new Date()
  const expired = await prisma.pointEntry.findMany({
    where: { userId, remaining: { gt: 0 }, expiresAt: { lte: now } }
  })
  if (!expired.length) return
  // One transaction for all of them instead of one per entry.
  await prisma.$transaction(
    expired.flatMap(entry => [
      prisma.pointEntry.update({ where: { id: entry.id }, data: { remaining: 0 } }),
      prisma.pointEntry.create({
        data: {
          userId,
          points: -entry.remaining,
          type: 'expire',
          description: `Istek bodova: ${entry.description}`
        }
      })
    ])
  )
}

/** Points a member has, has reserved in active coupons, and can still spend. */
export async function getBalance(userId: string, db: Db = prisma) {
  const now = new Date()
  const soon = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
  const [available, expiring, reserved] = await Promise.all([
    db.pointEntry.aggregate({
      where: { userId, remaining: { gt: 0 }, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
      _sum: { remaining: true }
    }),
    db.pointEntry.aggregate({
      where: { userId, remaining: { gt: 0 }, expiresAt: { gt: now, lte: soon } },
      _sum: { remaining: true }
    }),
    db.coupon.aggregate({
      where: { userId, status: 'active', expiresAt: { gt: now } },
      _sum: { points: true }
    })
  ])
  const total = available._sum.remaining ?? 0
  const held = reserved._sum.points ?? 0
  return {
    total,
    reserved: held,
    spendable: Math.max(0, total - held),
    expiringSoon: expiring._sum.remaining ?? 0
  }
}

/** Adds points that expire after the configured validity period. */
export async function awardPoints(
  db: Db,
  args: {
    userId: string
    points: number
    type: string
    description: string
    receiptId?: string
    createdById?: string
  }
) {
  if (args.points <= 0) return null
  const settings = await getClubSettings(db)
  return db.pointEntry.create({
    data: {
      ...args,
      remaining: args.points,
      expiresAt: addMonths(new Date(), settings.pointsValidMonths)
    }
  })
}

/**
 * Deducts points, spending the awards that expire first. Throws when the
 * member does not have enough. Must run inside a transaction.
 */
export async function spendPoints(
  tx: Tx,
  args: {
    userId: string
    points: number
    type: string
    description: string
    couponId?: string
    createdById?: string
  }
) {
  const now = new Date()
  const awards = await tx.pointEntry.findMany({
    where: {
      userId: args.userId,
      remaining: { gt: 0 },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }]
    },
    orderBy: [{ expiresAt: 'asc' }, { createdAt: 'asc' }]
  })
  const total = awards.reduce((sum, a) => sum + a.remaining, 0)
  if (total < args.points)
    throw createError({ statusCode: 400, message: 'Član nema dovoljno bodova' })

  let left = args.points
  for (const award of awards) {
    if (!left) break
    const take = Math.min(award.remaining, left)
    await tx.pointEntry.update({ where: { id: award.id }, data: { remaining: award.remaining - take } })
    left -= take
  }

  return tx.pointEntry.create({
    data: { ...args, points: -args.points, remaining: 0 }
  })
}

/** Date parts of an instant in Zagreb time. */
function zagrebParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: ZAGREB_TZ,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
    hourCycle: 'h23'
  }).formatToParts(date)
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? ''
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return {
    weekday,
    time: `${get('hour')}:${get('minute')}`,
    month: Number(get('month')),
    day: Number(get('day')),
    year: Number(get('year'))
  }
}

/** Promotions whose rules match a purchase made at `at`. */
export async function promotionsAt(at: Date) {
  const { weekday, time } = zagrebParts(at)
  const promotions = await prisma.promotion.findMany({
    where: {
      deletedAt: null,
      active: true,
      kind: { in: ['multiplier', 'bonus'] },
      startsAt: { lte: at },
      endsAt: { gte: at }
    }
  })
  return promotions.filter(p => {
    if (p.weekdays.length && !p.weekdays.includes(weekday)) return false
    if (p.startTime && time < p.startTime) return false
    if (p.endTime && time > p.endTime) return false
    return true
  })
}

/**
 * Points for a receipt: amount × points per euro, multiplied by the best
 * matching multiplier promotion, plus every matching bonus.
 */
export async function calculateReceiptPoints(amount: number, purchasedAt: Date) {
  const settings = await getClubSettings()
  const base = Math.floor(amount * settings.pointsPerEuro)
  const promotions = await promotionsAt(purchasedAt)

  const multiplier = promotions
    .filter(p => p.kind === 'multiplier' && p.multiplier && p.multiplier > 1)
    .sort((a, b) => b.multiplier! - a.multiplier!)[0]
  const bonuses = promotions.filter(
    p => p.kind === 'bonus' && p.bonusPoints && (!p.minAmount || amount >= Number(p.minAmount))
  )

  const multiplied = multiplier ? Math.round(base * multiplier.multiplier!) : base
  const bonus = bonuses.reduce((sum, p) => sum + p.bonusPoints!, 0)
  return {
    base,
    points: multiplied + bonus,
    applied: [
      ...(multiplier ? [{ id: multiplier.id, title: multiplier.title, extra: multiplied - base }] : []),
      ...bonuses.map(p => ({ id: p.id, title: p.title, extra: p.bonusPoints! }))
    ]
  }
}

/** Grants the yearly birthday gift on (or within 7 days after) the birthday. */
export async function maybeGrantBirthdayBonus(user: {
  id: string
  birthday: Date | null
  lastBirthdayBonus: number | null
}) {
  if (!user.birthday) return
  const today = zagrebParts(new Date())
  if (user.lastBirthdayBonus === today.year) return

  const birthdayThisYear = Date.UTC(today.year, user.birthday.getUTCMonth(), user.birthday.getUTCDate())
  const todayUtc = Date.UTC(today.year, today.month - 1, today.day)
  const daysSince = (todayUtc - birthdayThisYear) / 86_400_000
  if (daysSince < 0 || daysSince > 7) return

  const settings = await getClubSettings()
  await prisma.$transaction(async tx => {
    // Re-check inside the transaction so two requests cannot both grant it.
    const updated = await tx.user.updateMany({
      where: {
        id: user.id,
        OR: [{ lastBirthdayBonus: null }, { lastBirthdayBonus: { not: today.year } }]
      },
      data: { lastBirthdayBonus: today.year }
    })
    if (!updated.count) return
    await awardPoints(tx, {
      userId: user.id,
      points: settings.birthdayBonus,
      type: 'birthday',
      description: 'Rođendanski poklon 🎂'
    })
    await tx.notification.create({
      data: {
        userId: user.id,
        title: 'Sretan rođendan! 🎉',
        body: `Poklanjamo vam ${settings.birthdayBonus} bodova. Uživajte u nagradama!`,
        link: '/club/nagrade'
      }
    })
  })
}

/** Short, unambiguous coupon code, e.g. "AC-7KQ2-M9XP". */
export function newCouponCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  const chars = [...bytes].map(b => alphabet[b % alphabet.length])
  return `AC-${chars.slice(0, 4).join('')}-${chars.slice(4).join('')}`
}

export const publicMember = (user: {
  id: string
  email: string
  firstname: string | null
  lastname: string | null
}) => {
  // Staff only need a name to greet the member; the email is masked.
  if (user.email.endsWith('@deleted.invalid')) return { id: user.id, name: 'Izbrisani član' }
  const [local, domain] = user.email.split('@')
  const masked = `${local!.slice(0, 2)}***@${domain}`
  return { id: user.id, name: [user.firstname, user.lastname].filter(Boolean).join(' ') || masked }
}

/** Accepts a scanned or typed coupon code in any format; null if invalid. */
export function parseCouponCode(raw: string | undefined) {
  const clean = decodeURIComponent(raw ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^AC/, '')
  return clean.length === 8 ? `AC-${clean.slice(0, 4)}-${clean.slice(4)}` : null
}
