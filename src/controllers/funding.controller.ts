import type { Request, Response } from "express"

import { getStripeInstance } from "../config/stripe.js"
import type { AuthUser } from "../middlewares/auth.middleware.js"
import * as fundings from "../models/funding.model.js"
import ApiError from "../utils/ApiError.js"

const MIN_FUNDING_AMOUNT = 10
const MAX_FUNDING_AMOUNT = 1_000_000
const CURRENCY = "bdt"

function currentUser(req: Request): AuthUser {
  if (!req.user) throw new ApiError(401, "Unauthorized")
  return req.user
}

function getClientBaseUrl() {
  const origin =
    process.env.CLIENT_ORIGIN?.split(",")[0]?.trim() || "http://localhost:3000"
  return origin.replace(/\/+$/, "")
}

export const getFundings = async (_req: Request, res: Response) => {
  const [data, total] = await Promise.all([
    fundings.findAllFundings(),
    fundings.totalFunding(),
  ])

  return res.status(200).json({ success: true, data, total })
}

/**
 * Creates a hosted Stripe Checkout Session for a funding contribution.
 * The amount is validated server-side and the contributor identity comes from
 * the verified JWT — never from the request body.
 */
export const createCheckoutSession = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const body = req.body as Record<string, unknown>
  const amount = Number(body.amount)

  if (!Number.isFinite(amount) || !Number.isInteger(amount)) {
    throw new ApiError(400, "Amount must be a whole number of BDT")
  }
  if (amount < MIN_FUNDING_AMOUNT || amount > MAX_FUNDING_AMOUNT) {
    throw new ApiError(
      400,
      `Amount must be between ${MIN_FUNDING_AMOUNT} and ${MAX_FUNDING_AMOUNT} BDT`,
    )
  }

  const clientBase = getClientBaseUrl()
  const session = await getStripeInstance().checkout.sessions.create({
    mode: "payment",
    customer_email: user.email,
    line_items: [
      {
        price_data: {
          currency: CURRENCY,
          product_data: {
            name: "RoktoChai Community Funding",
            description: `Funding contribution by ${user.name}`,
          },
          unit_amount: Math.round(amount * 100), // BDT -> paisa
        },
        quantity: 1,
      },
    ],
    metadata: {
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      amount: String(amount),
      currency: CURRENCY,
    },
    success_url: `${clientBase}/funding/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${clientBase}/funding/cancel`,
  })

  return res.status(200).json({
    success: true,
    message: "Stripe checkout session created successfully",
    data: { url: session.url, sessionId: session.id },
  })
}
