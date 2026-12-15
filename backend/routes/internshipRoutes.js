import express from "express";
import {
  createInternship,
  getInternships,
  getMyInternships,
  getInternshipById,
  updateInternship,
  deleteInternship,
} from "../controllers/internshipController.js";
import { protect, optionalProtect } from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import { validateBody, validateObjectId, validateQuery } from "../middleware/validate.js";
import { writeLimiter } from "../middleware/rateLimiters.js";
import {
  createInternshipSchema,
  updateInternshipSchema,
  internshipQuerySchema,
  companyInternshipQuerySchema,
} from "../validators/internshipValidators.js";

const router = express.Router();

router.get("/", validateQuery(internshipQuerySchema), getInternships);
router.get(
  "/mine",
  protect,
  authorize("company"),
  validateQuery(companyInternshipQuerySchema),
  getMyInternships,
);
router.post(
  "/",
  protect,
  authorize("company"),
  writeLimiter,
  validateBody(createInternshipSchema),
  createInternship,
);
router.get("/:id", optionalProtect, validateObjectId(), getInternshipById);
router.patch(
  "/:id",
  protect,
  authorize("company"),
  validateObjectId(),
  validateBody(updateInternshipSchema),
  updateInternship,
);
router.delete(
  "/:id",
  protect,
  authorize("company"),
  validateObjectId(),
  deleteInternship,
);

export default router;
