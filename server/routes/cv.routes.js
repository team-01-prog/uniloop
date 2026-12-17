import express from "express";
import { protect } from "../middleware/auth.js";
import { getCVs, getCV, createCV, updateCV, deleteCV } from "../controllers/cv.controller.js";

const router = express.Router();

// CV records are private and require a signed-in user.
router.use(protect);
router.get("/", getCVs);
router.get("/:id", getCV);
router.post("/", createCV);
router.put("/:id", updateCV);
router.delete("/:id", deleteCV);

export default router;
