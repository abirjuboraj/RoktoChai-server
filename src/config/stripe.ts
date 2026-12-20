import Stripe from "stripe"

let stripeInstance: Stripe | null = null

/**
 * Returns a configured Stripe instance.
 *
 * Lazily initialized with STRIPE_SECRET_KEY so the app can still start when the
 * key is missing — only payment routes will fail, with a clear error message.
 */
export function getStripeInstance(): Stripe {
  if (!stripeInstance) {
    const secretKey = process.env.STRIPE_SECRET_KEY
    if (!secretKey) {
      throw new Error("STRIPE_SECRET_KEY is not defined in environment variables")
    }

    stripeInstance = new Stripe(secretKey, {
      apiVersion: "2026-12-16.endive",
    })
  }

  return stripeInstance
}

export default getStripeInstance
