import { prisma } from '~/server/utils/prisma'

export const effectivePrice = (product: { price: unknown; discountPrice: unknown }) =>
  Number(product.discountPrice ?? product.price)

/**
 * Ids of the active category with this name (case-insensitive) and of all its
 * active sub-categories, or null when there is no such category. One query
 * for the whole (small) category table instead of one per tree level.
 */
export async function categoryWithDescendants(name: string): Promise<string[] | null> {
  const categories = await prisma.productCategory.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true, parentId: true }
  })

  const wanted = name.toLocaleLowerCase('hr')
  const root = categories.find(c => c.name.toLocaleLowerCase('hr') === wanted)
  if (!root) return null

  const children = new Map<string, string[]>()
  for (const c of categories) {
    if (!c.parentId) continue
    children.set(c.parentId, [...(children.get(c.parentId) ?? []), c.id])
  }

  const ids: string[] = []
  const queue = [root.id]
  while (queue.length) {
    const id = queue.shift()!
    if (ids.includes(id)) continue // guards against a cycle in bad data
    ids.push(id)
    queue.push(...(children.get(id) ?? []))
  }
  return ids
}
