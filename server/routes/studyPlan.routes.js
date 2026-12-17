import express from "express";
import { protect } from "../middleware/auth.js";

import {
  getStudyPlans,
  getStudyPlan,
  createStudyPlan,
  updateStudyPlan,
  deleteStudyPlan
} from "../controllers/studyPlan.controller.js";

const router = express.Router();

// REQUIREMENT: Section C — Protect StudyPlan routes with JWT authentication.
router.use(protect);

// Get all study plans.
router.get("/", getStudyPlans);

// Get one study plan.
router.get("/:id", getStudyPlan);

// Add a daily schedule or exam countdown.
router.post("/", createStudyPlan);

// Update a study plan.
router.put("/:id", updateStudyPlan);

// Delete a study plan.
router.delete("/:id", deleteStudyPlan);

export default router;