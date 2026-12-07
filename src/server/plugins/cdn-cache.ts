import { applyCdnCacheHeaders } from '~/server/utils/cdn'

export default defineNitroPlugin(nitroApp => {
  nitroApp.hooks.hook('beforeResponse', event => applyCdnCacheHeaders(event))
})
