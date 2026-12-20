import { Router } from "express"

import * as controller from "../controllers/funding.controller.js"
import { verifyActive, verifyToken } from "../middlewares/auth.middleware.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const router = Router()

router.get("/", verifyToken, asyncHandler(controller.getFundings))
router.post(
  "/create-checkout-session",
  verifyToken,
  verifyActive,
  asyncHandler(controller.createCheckoutSession),
)
// Only a token is required here: a user blocked after paying must still get
// their completed payment recorded.
router.get(
  "/verify-session",
  verifyToken,
  asyncHandler(controller.verifyCheckoutSession),
)

export default router
