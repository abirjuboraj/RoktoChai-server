import { Router } from "express"

import donationRequestRoutes from "./donation-request.routes.js"
import fundingRoutes from "./funding.routes.js"
import healthRoutes from "./health.routes.js"
import statsRoutes from "./stats.routes.js"
import userRoutes from "./user.routes.js"
import { chatRouter } from "./chat.routes.js"

const router = Router()

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "RoktoChai API v1 is running",
  })
})

router.use("/health", healthRoutes)
router.use("/donation-requests", donationRequestRoutes)
router.use("/users", userRoutes)
router.use("/fundings", fundingRoutes)
router.use("/stats", statsRoutes)
router.use("/chat", chatRouter)

export default router
