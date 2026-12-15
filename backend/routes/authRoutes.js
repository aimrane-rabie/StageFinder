import express from "express";
import {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  uploadMyResume,
  deleteMyResume,
  downloadMyResume,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import { validateBody } from "../middleware/validate.js";
import { authLimiter, resumeLimiter, writeLimiter } from "../middleware/rateLimiters.js";
import { resumeUpload } from "../middleware/resumeUpload.js";
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
} from "../validators/authValidators.js";

const router = express.Router();

router.post("/register", authLimiter, validateBody(registerSchema), register);
router.post("/login", authLimiter, validateBody(loginSchema), login);
router.get("/me", protect, getMe);
router.patch("/profile", protect, validateBody(updateProfileSchema), updateProfile);
router.post(
  "/profile/resume",
  protect,
  authorize("student"),
  resumeLimiter,
  resumeUpload,
  uploadMyResume,
);
router.get("/profile/resume", protect, authorize("student"), downloadMyResume);
router.delete("/profile/resume", protect, authorize("student"), deleteMyResume);
router.patch(
  "/password",
  protect,
  writeLimiter,
  validateBody(changePasswordSchema),
  changePassword,
);

export default router;
