import { defineEventHandler, setHeader } from 'h3'
import { prisma } from '~/server/utils/prisma'
import appConfig from '~/appConfig.json'

// llms.txt (https://llmstxt.org) – a plain markdown summary of the store so
// AI assistants and answer engines can describe and cite it accurately.
export default defineEventHandler(async event => {
  const base = (process.env.APP_BASE_URL || `https://${appConfig.url}`).replace(/\/$/, '')
  const company = appConfig.companyData
  const categoryUrl = (name: string) => `${base}/webshop/${encodeURIComponent(name)}`

  const [categories, products] = await Promise.all([
    prisma.productCategory.findMany({
      where: { deletedAt: null },
      orderBy: { name: 'asc' },
      select: { name: true }
    }),
    prisma.product.findMany({
      where: { deletedAt: null, productCategory: { deletedAt: null } },
      orderBy: { name: 'asc' },
      take: 1000,
      select: {
        id: true,
        name: true,
        price: true,
        discountPrice: true,
        available: true,
        productCategory: { select: { name: true } }
      }
    })
  ])

  const price = (value: unknown) => `${Number(value).toFixed(2).replace('.', ',')} €`

  const lines = [
    `# ${company.title}`,
    '',
    `> ${appConfig.seo.description}`,
    '',
    '## O trgovini',
    '',
    `- Naziv: ${company.title}`,
    `- Adresa: ${company.addressLine1} (${company.addressLine2}, ${company.addressLine3}), ${company.postalCode} Zadar, Hrvatska`,
    `- Telefon: ${company.telephone}`,
    `- Email: ${company.email}`,
    `- Webshop: ${base}/webshop`,
    '- Dostava: BoxNow paketomati (5,00 €) ili pošta na adresu diljem Hrvatske (oboje besplatno za narudžbe od 40 € naviše), besplatna dostava na adresu u Zadru i okolici (poštanski brojevi 23000, 23205, 23206, 23231) ili besplatno osobno preuzimanje u trgovini',
    '- Plaćanje: kartice (Visa, Mastercard, Maestro…) putem Stripea; pouzećem pri osobnom preuzimanju',
    '- Jezik stranice: hrvatski; cijene u eurima s PDV-om',
    '',
    '## Važne stranice',
    '',
    `- [Trgovina – svi proizvodi](${base}/webshop)`,
    `- [O nama](${base}/o-nama)`,
    `- [Kontakt i lokacija](${base}/kontakt)`,
    `- [Uvjeti prodaje](${base}/uvjeti-prodaje)`,
    '',
    '## Kategorije',
    '',
    ...categories.map(c => `- [${c.name}](${categoryUrl(c.name)})`),
    '',
    '## Proizvodi',
    '',
    ...products.map(p => {
      const current = p.discountPrice ?? p.price
      const sale = p.discountPrice ? ` (akcija, redovno ${price(p.price)})` : ''
      const stock = p.available === false ? ' – trenutno nedostupno' : ''
      return `- [${p.name}](${categoryUrl(p.productCategory.name)}/${p.id}): ${price(current)}${sale}, kategorija ${p.productCategory.name}${stock}`
    }),
    ''
  ]

  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600')
  return lines.join('\n')
})
