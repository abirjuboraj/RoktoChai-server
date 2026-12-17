import { Router } from "express"

import healthRoutes from "./health.routes.js"

const router = Router()

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "RoktoChai API v1 is running",
  })
})

router.use("/health", healthRoutes)

export default router
