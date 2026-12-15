import express from "express";
import {
  createApplication,
  getMyApplications,
  getApplicationById,
  updateApplicationStatus,
  getInternshipApplications,
  getCompanyApplications,
  getApplicationResume,
} from "../controllers/applicationController.js";
import { protect } from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import { validateBody, validateObjectId, validateQuery } from "../middleware/validate.js";
import { writeLimiter } from "../middleware/rateLimiters.js";
import {
  createApplicationSchema,
  updateApplicationStatusSchema,
  applicationQuerySchema,
} from "../validators/applicationValidators.js";

const router = express.Router();

router.post(
  "/",
  protect,
  authorize("student"),
  writeLimiter,
  validateBody(createApplicationSchema),
  createApplication,
);
router.get(
  "/mine",
  protect,
  authorize("student"),
  validateQuery(applicationQuerySchema),
  getMyApplications,
);
router.get(
  "/company",
  protect,
  authorize("company"),
  validateQuery(applicationQuerySchema),
  getCompanyApplications,
);
router.get(
  "/internship/:internshipId",
  protect,
  authorize("company"),
  validateObjectId("internshipId"),
  validateQuery(applicationQuerySchema),
  getInternshipApplications,
);
router.get("/:id/resume", protect, validateObjectId(), getApplicationResume);
router.get("/:id", protect, validateObjectId(), getApplicationById);
router.patch(
  "/:id/status",
  protect,
  authorize("company"),
  validateObjectId(),
  validateBody(updateApplicationStatusSchema),
  updateApplicationStatus,
);

export default router;
