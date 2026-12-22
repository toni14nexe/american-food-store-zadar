import { defineEventHandler } from 'h3'
import { prisma } from '~/server/utils/prisma'
import { publicDiscount } from '~/server/utils/discount'

/**
 * The code the owner chose to announce above the site header, if one is
 * valid now. Cached at the CDN with the catalogue (purged when codes change);
 * the browser hides it once validTo has passed.
 */
export default defineEventHandler(async () => {
  const now = new Date()
  const candidates = await prisma.discountCode.findMany({
    where: { active: true, showBanner: true, validFrom: { lte: now }, validTo: { gte: now } },
    orderBy: { percent: 'desc' },
    take: 5
  })
  const usable = candidates.find(d => d.maxUses === null || d.usedCount < d.maxUses)
  return { discount: usable ? publicDiscount(usable) : null }
})
