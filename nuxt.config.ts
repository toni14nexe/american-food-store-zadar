// https://nuxt.com/docs/api/configuration/nuxt-config
import appConfig from './src/appConfig.json'

const siteUrl = (process.env.APP_BASE_URL || `https://${appConfig.url}`).replace(
  /\/$/,
  ''
)

export default defineNuxtConfig({
  ssr: true,
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },

  srcDir: 'src/',
  serverDir: 'src/server',

  nitro: {
    preset: 'netlify'
  },

  routeRules: {
    // The backoffice is an app behind a login: nothing to index and nothing
    // to gain from server rendering, so it loads as a client-side SPA shell
    // and only its API calls reach the server.
    '/backoffice/**': { ssr: false }
  },

  modules: [
    '@nuxt/ui',
    '@pinia/nuxt',
    'nuxt-site-config',
    '@nuxtjs/robots',
    '@nuxtjs/sitemap',
    'nuxt-schema-org',
    'nuxt-seo-utils'
  ],

  css: ['~/assets/css/main.css'],

  ui: {
    // The storefront is designed for a single warm light theme.
    colorMode: false,
    theme: {
      colors: [
        'primary',
        'secondary',
        'success',
        'info',
        'warning',
        'error',
        'neutral'
      ]
    }
  },

  fonts: {
    families: [
      { name: 'Fraunces', provider: 'google', weights: [500, 600, 700] },
      { name: 'DM Sans', provider: 'google', weights: [400, 500, 600, 700] }
    ]
  },

  runtimeConfig: {
    siteUrl,
    public: {
      enviroment: process.env.ENVIROMENT,
      appBaseUrl: process.env.APP_BASE_URL,
      axiosApiBaseUrl: process.env.AXIOS_API_BASE_URL,
      cloudinaryPreset: process.env.CLOUDINARY_PRESET,
      cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME
    }
  },

  site: {
    url: siteUrl,
    name: appConfig.title,
    description: appConfig.seo.description,
    defaultLocale: 'hr',
    trailingSlash: false
  },

  seo: {
    meta: {
      themeColor: '#4d3125',
      twitterCard: 'summary_large_image'
    }
  },

  robots: {
    disallow: [
      '/backoffice',
      '/kosarica',
      '/narudzba',
      '/check-stripe-payment',
      '/pretrazivanje',
      '/club/prijava',
      '/club/potvrda',
      '/club/zaboravljena-lozinka',
      '/club/nova-lozinka',
      '/club/uslikaj',
      '/club/nagrade',
      '/club/kuponi',
      '/club/racuni',
      '/club/obavijesti',
      '/club/profil'
    ]
  },

  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    exclude: [
      '/backoffice/**',
      '/kosarica',
      '/narudzba/**',
      '/check-stripe-payment',
      '/pretrazivanje',
      '/club/prijava',
      '/club/potvrda',
      '/club/zaboravljena-lozinka',
      '/club/nova-lozinka',
      '/club/uslikaj',
      '/club/nagrade',
      '/club/kuponi/**',
      '/club/racuni',
      '/club/obavijesti',
      '/club/profil'
    ]
  },

  schemaOrg: {
    identity: {
      type: ['LocalBusiness', 'Store'],
      name: appConfig.companyData.title,
      url: siteUrl,
      logo: `${siteUrl}/web-app-manifest-512x512.png`,
      image: `${siteUrl}/og-image.jpg`,
      description: appConfig.seo.description,
      email: appConfig.companyData.email,
      telephone: appConfig.companyData.telephone,
      taxID: appConfig.companyData.OIB,
      priceRange: '€',
      currenciesAccepted: 'EUR',
      paymentAccepted: 'Cash, Credit Card, Debit Card',
      address: {
        streetAddress: `${appConfig.companyData.addressLine1.replace(', Zadar', '')}, ${appConfig.companyData.addressLine2}, ${appConfig.companyData.addressLine3}`,
        addressLocality: 'Zadar',
        postalCode: appConfig.companyData.postalCode,
        addressRegion: 'Zadarska županija',
        addressCountry: 'HR'
      },
      hasMap: appConfig.googleMapUrl,
      sameAs: Object.values(appConfig.links).filter(Boolean)
    }
  },

  app: {
    head: {
      htmlAttrs: { lang: 'hr' },
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      titleTemplate: `%s %separator %siteName`,
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon-96x96.png' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'shortcut icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { key: 'manifest', rel: 'manifest', href: '/site.webmanifest' }
      ],
      meta: [
        { name: 'apple-mobile-web-app-title', content: 'American Zadar' },
        { name: 'author', content: appConfig.companyData.title },
        { name: 'format-detection', content: 'telephone=no' }
      ]
    }
  },

  vite: {
    resolve: {
      alias: {
        '.prisma/client/index-browser':
          './node_modules/.prisma/client/index-browser.js'
      }
    }
  }
})
