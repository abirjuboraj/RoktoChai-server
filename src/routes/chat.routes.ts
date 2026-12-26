import { Router } from "express"

import * as controller from "../controllers/chat.controller.js"
import { optionalAuth } from "../middlewares/auth.middleware.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const router = Router()

// optionalAuth populates req.user from a verified JWT when present; chat stays
// usable by guests while the answer is scoped to the caller's real access.
router.post("/", optionalAuth, asyncHandler(controller.handleChatMessage))

export default router
