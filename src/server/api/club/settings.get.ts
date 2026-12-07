import { defineEventHandler } from 'h3'
import { getClubSettings } from '~/server/utils/club'

/** The programme's public rules (for the rules and landing pages). */
export default defineEventHandler(async () => {
  const s = await getClubSettings()
  return {
    signupBonus: s.signupBonus,
    pointsPerEuro: s.pointsPerEuro,
    pointsValidMonths: s.pointsValidMonths,
    birthdayBonus: s.birthdayBonus,
    couponValidDays: s.couponValidDays,
    receiptMaxAgeDays: s.receiptMaxAgeDays
  }
})
