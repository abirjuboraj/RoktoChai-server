import { Router } from "express";

import * as controller from "../controllers/donation-request.controller.js";
import {
  requireRoles,
  verifyActive,
  verifyDonor,
  verifyStaff,
  verifyToken,
} from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

const verifyRequester = requireRoles("donor", "admin");


router.get("/public", asyncHandler(controller.getPublicDonationRequests));

// Private reads.
router.get(
  "/mine",
  verifyToken,
  verifyDonor,
  asyncHandler(controller.getMyDonationRequests),
);
router.get(
  "/all",
  verifyToken,
  verifyStaff,
  asyncHandler(controller.getAllDonationRequests),
);

router.get("/donated", verifyToken,verifyDonor, asyncHandler(controller.getDonatedRequests));
router.get(
  "/:id",
  verifyToken,
  asyncHandler(controller.getDonationRequestById),
);

router.post(
  "/",
  verifyToken,
  verifyActive,
  verifyRequester,
  asyncHandler(controller.createDonationRequest),
);
router.patch(
  "/:id",
  verifyToken,
  verifyActive,
  verifyRequester,
  asyncHandler(controller.updateDonationRequest),
);
router.delete(
  "/:id",
  verifyToken,
  verifyRequester,
  asyncHandler(controller.deleteDonationRequest),
);
router.patch(
  "/:id/donate",
  verifyToken,
  verifyActive,
  verifyRequester,
  asyncHandler(controller.donateToRequest),
)
router.patch(
  "/:id/status",
  verifyToken,
  verifyActive,
  asyncHandler(controller.updateDonationStatus),
);

export default router;
