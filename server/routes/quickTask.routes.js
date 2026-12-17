import express from "express";
import { protect } from "../middleware/auth.js";

import {
  getQuickTasks,
  getQuickTask,
  createQuickTask,
  updateQuickTask,
  deleteQuickTask
} from "../controllers/quickTask.controller.js";

const router = express.Router();

// REQUIREMENT: Section C — Protect QuickTask routes with JWT authentication.
router.use(protect);

// Get all tasks.
router.get("/", getQuickTasks);

// Get one task.
router.get("/:id", getQuickTask);

// Add a task.
router.post("/", createQuickTask);

// Update a task.
router.put("/:id", updateQuickTask);

// Delete a task.
router.delete("/:id", deleteQuickTask);

export default router;