import express from "express";
import { getRecommendations } from "../controllers/recommendationController.js";
import { protect } from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import { validateQuery } from "../middleware/validate.js";
import { recommendationQuerySchema } from "../validators/recommendationValidators.js";

const router = express.Router();

router.get(
  "/",
  protect,
  authorize("student"),
  validateQuery(recommendationQuerySchema),
  getRecommendations,
);

export default router;
