import { Router } from "express"

import * as controller from "../controllers/funding.controller.js"
import { verifyToken } from "../middlewares/auth.middleware.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const router = Router()

router.get("/", verifyToken, asyncHandler(controller.getFundings))
// Funding is open to every signed-in user, including blocked users.
// verifyActive belongs only on donation-request creation.
router.post(
  "/create-checkout-session",
  verifyToken,
  asyncHandler(controller.createCheckoutSession),
)
// Only a token is required here as well: a user blocked after paying must
// still get their completed payment recorded.
router.get(
  "/verify-session",
  verifyToken,
  asyncHandler(controller.verifyCheckoutSession),
)
router.get(
  "/checkout-status",
  verifyToken,
  asyncHandler(controller.getCheckoutStatus),
)

export default router
