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
    cancel_url: `${clientBase}/funding/cancel?session_id={CHECKOUT_SESSION_ID}`,
  })

  return res.status(200).json({
    success: true,
    message: "Stripe checkout session created successfully",
    data: { url: session.url, sessionId: session.id },
  })
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    error instanceof Error && (error as { code?: number }).code === 11000
  )
}

/**
 * Verifies a Checkout Session on the success page and records the funding.
 * Ownership is checked against the JWT identity; duplicate verifications are
 * safe thanks to the session-id lookup plus the collection's unique index.
 */
export const verifyCheckoutSession = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const sessionId =
    typeof req.query.session_id === "string" ? req.query.session_id.trim() : ""

  if (!sessionId) {
    throw new ApiError(400, "session_id query parameter is required")
  }

  const session = await getStripeInstance().checkout.sessions.retrieve(sessionId)
  if (!session) throw new ApiError(404, "Stripe session not found")

  const metadata = session.metadata ?? {}
  const sessionEmail = session.customer_email ?? metadata.userEmail
  if (
    sessionEmail &&
    sessionEmail.toLowerCase() !== user.email.toLowerCase()
  ) {
    throw new ApiError(403, "You do not have permission to view this payment")
  }
  if (metadata.userId && metadata.userId !== user.id) {
    throw new ApiError(403, "You do not have permission to view this payment")
  }

  if (session.payment_status !== "paid") {
    return res.status(200).json({
      success: false,
      message: "Payment has not been completed yet",
      data: { paid: false, status: session.payment_status },
    })
  }

  const existing = await fundings.findPaymentBySessionId(session.id)
  if (existing) {
    return res.status(200).json({
      success: true,
      message: "Funding already verified and recorded",
      data: { paid: true, funding: existing },
    })
  }

  // This is our funding flow only: metadata is set by createCheckoutSession.
  if (session.mode !== "payment" || !metadata.userId || !metadata.amount) {
    throw new ApiError(400, "Session metadata is missing funding details")
  }

  const stripeAmount = (session.amount_total ?? 0) / 100 // paisa -> BDT
  if (
    !Number.isFinite(stripeAmount) ||
    stripeAmount <= 0 ||
    Math.abs(stripeAmount - Number(metadata.amount)) > 0.01
  ) {
    throw new ApiError(400, "Payment amount does not match the session")
  }

  const record = {
    userId: metadata.userId,
    userName: metadata.userName || user.name,
    userEmail: metadata.userEmail || user.email,
    amount: stripeAmount,
    currency: session.currency || CURRENCY,
    stripeSessionId: session.id,
    transactionId:
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id ?? session.id,
    paymentStatus: "paid" as const,
    paidAt: new Date(),
  }

  try {
    const id = await fundings.insertFunding(record)

    return res.status(200).json({
      success: true,
      message: "Funding successfully verified and saved",
      data: { paid: true, funding: { ...record, _id: id } },
    })
  } catch (error) {
    // A concurrent verification may have inserted first — return that record.
    if (isDuplicateKeyError(error)) {
      const raced = await fundings.findPaymentBySessionId(session.id)
      if (raced) {
        return res.status(200).json({
          success: true,
          message: "Funding already verified and recorded",
          data: { paid: true, funding: raced },
        })
      }
    }
    throw error
  }
}

/**
 * Lightweight status check for the success/cancel pages. Returns `exists: false`
 * for unknown session ids instead of throwing, so those pages can redirect
 * users who open the URLs without a real checkout.
 */
export const getCheckoutStatus = async (req: Request, res: Response) => {
  const user = currentUser(req)
  const sessionId =
    typeof req.query.session_id === "string" ? req.query.session_id.trim() : ""

  if (!sessionId) {
    throw new ApiError(400, "session_id query parameter is required")
  }

  let session
  try {
    session = await getStripeInstance().checkout.sessions.retrieve(sessionId)
  } catch {
    return res.status(200).json({
      success: true,
      data: {
        exists: false,
        owned: false,
        isFundingSession: false,
        paymentStatus: null,
      },
    })
  }

  const metadata = session.metadata ?? {}
  const sessionEmail = session.customer_email ?? metadata.userEmail
  const owned =
    (!sessionEmail ||
      sessionEmail.toLowerCase() === user.email.toLowerCase()) &&
    (!metadata.userId || metadata.userId === user.id)

  return res.status(200).json({
    success: true,
    data: {
      exists: true,
      owned,
      isFundingSession: Boolean(metadata.userId && metadata.amount),
      paymentStatus: session.payment_status,
    },
  })
}
