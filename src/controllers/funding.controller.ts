import type { Request, Response } from "express"

import type { AuthUser } from "../middlewares/auth.middleware.js"
import * as fundings from "../models/funding.model.js"
import ApiError from "../utils/ApiError.js"

function currentUser(req: Request): AuthUser {
  if (!req.user) throw new ApiError(401, "Unauthorized")
  return req.user
}

export const getFundings = async (_req: Request, res: Response) => {
  const [data, total] = await Promise.all([
    fundings.findAllFundings(),
    fundings.totalFunding(),
  ])

  return res.status(200).json({ success: true, data, total })
}

// PLACEHOLDER: SSLCommerz checkout is not wired yet. The client should send the
// confirmed transaction id and amount after payment. Replace this handler with
// a validated SSLCommerz payment verification when those credentials are ready.
// export const createFunding = async (req: Request, res: Response) => {
//   const user = currentUser(req)
//   const body = req.body as Record<string, unknown>

//   const amount = Number(body.amount)
//   const transactionId =
//     typeof body.transactionId === "string" ? body.transactionId.trim() : ""

//   if (!Number.isFinite(amount) || amount <= 0) {
//     throw new ApiError(400, "A valid amount is required")
//   }
//   if (!transactionId) {
//     throw new ApiError(400, "A transaction id is required")
//   }

//   const id = await fundings.insertFunding({
//     userId: user.id,
//     userName: user.name,
//     amount,
//     currency: typeof body.currency === "string" ? body.currency : "BDT",
//     transactionId,
//   })

//   return res.status(201).json({
//     success: true,
//     message: "Funding recorded",
//     data: { id },
//   })
// }
