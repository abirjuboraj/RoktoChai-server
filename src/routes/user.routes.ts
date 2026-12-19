import { Router } from "express";

import * as controller from "../controllers/user.controller.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/donors", asyncHandler(controller.searchDonors));

router.get("/me", verifyToken, asyncHandler(controller.getMyProfile));
router.patch("/me", verifyToken, asyncHandler(controller.updateMyProfile));

router.get("/", verifyToken, verifyAdmin, asyncHandler(controller.getAllUsers));
router.patch(
  "/:id/role",
  verifyToken,
  verifyAdmin,
  asyncHandler(controller.updateUserRole),
);
router.patch(
  "/:id/status",
  verifyToken,
  verifyAdmin,
  asyncHandler(controller.updateUserStatus),
);

export default router;
