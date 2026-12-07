import Stripe from 'stripe'

let client: Stripe | undefined

export function useStripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is not set')
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY, {
    // Pinned to the API version the integration was built and tested with.
    apiVersion: '2025-04-30.basil' as Stripe.LatestApiVersion
  })
  return client
}

/** Marks sessions created by this webshop. */
export const SESSION_SOURCE = 'afs-webshop'
