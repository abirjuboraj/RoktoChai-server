import { Router } from "express"

import * as controller from "../controllers/chat.controller.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const router = Router()

router.post("/", asyncHandler(controller.handleChatMessage))

export default router
