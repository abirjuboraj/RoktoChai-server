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

export default router
