import type { SitemapUrlInput } from '#sitemap/types'
import { prisma } from '~/server/utils/prisma'

// The sitemap module encodes URLs itself, so paths are passed unencoded.
const categoryPath = (name: string) => `/webshop/${name}`

export default defineSitemapEventHandler(async () => {
  const [categories, products] = await Promise.all([
    prisma.productCategory.findMany({
      where: { deletedAt: null },
      select: { name: true, image: true, updatedAt: true, createdAt: true }
    }),
    prisma.product.findMany({
      where: { deletedAt: null, productCategory: { deletedAt: null } },
      select: {
        id: true,
        name: true,
        images: true,
        updatedAt: true,
        createdAt: true,
        productCategory: { select: { name: true } }
      }
    })
  ])

  const staticUrls: SitemapUrlInput[] = [
    { loc: '/', changefreq: 'daily', priority: 1 },
    { loc: '/webshop', changefreq: 'daily', priority: 0.9 },
    { loc: '/najprodavanije', changefreq: 'weekly', priority: 0.8 },
    { loc: '/o-nama', changefreq: 'monthly', priority: 0.6 },
    { loc: '/kontakt', changefreq: 'monthly', priority: 0.7 },
    { loc: '/uvjeti-prodaje', changefreq: 'yearly', priority: 0.3 },
    { loc: '/online-placanje', changefreq: 'yearly', priority: 0.2 },
    { loc: '/uvjeti-koristenja', changefreq: 'yearly', priority: 0.2 },
    { loc: '/zastita-privatnosti', changefreq: 'yearly', priority: 0.2 },
    { loc: '/kolacici', changefreq: 'yearly', priority: 0.2 }
  ]

  const categoryUrls: SitemapUrlInput[] = categories.map(category => ({
    loc: categoryPath(category.name),
    lastmod: category.updatedAt ?? category.createdAt,
    changefreq: 'weekly',
    priority: 0.8,
    images: category.image ? [{ loc: category.image }] : undefined
  }))

  const productUrls: SitemapUrlInput[] = products.map(product => ({
    loc: `${categoryPath(product.productCategory.name)}/${product.id}`,
    lastmod: product.updatedAt ?? product.createdAt,
    changefreq: 'weekly',
    priority: 0.7,
    images: product.images.slice(0, 5).map(image => ({
      loc: image,
      title: product.name
    }))
  }))

  return [...staticUrls, ...categoryUrls, ...productUrls]
})
