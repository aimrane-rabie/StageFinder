import express from "express";
import {
  getStudentDashboard,
  getCompanyDashboard,
} from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/student", protect, authorize("student"), getStudentDashboard);
router.get("/company", protect, authorize("company"), getCompanyDashboard);

export default router;
