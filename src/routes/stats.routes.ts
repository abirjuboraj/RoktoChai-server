import { Router } from "express"

import * as controller from "../controllers/stats.controller.js"
import { verifyStaff, verifyToken } from "../middlewares/auth.middleware.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const router = Router()

router.get(
  "/overview",
  verifyToken,
  verifyStaff,
  asyncHandler(controller.getDashboardOverview),
)
router.get(
  "/",
  verifyToken,
  verifyStaff,
  asyncHandler(controller.getDashboardStats),
)

export default router
