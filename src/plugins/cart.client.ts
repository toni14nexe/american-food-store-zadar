// Restores the shopping cart saved in the browser.
export default defineNuxtPlugin(() => {
  useCartStore().hydrate()
})
