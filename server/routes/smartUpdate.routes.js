import express from "express";
import { protect } from "../middleware/auth.js";
import { getSmartUpdates, getSmartUpdate, createSmartUpdate, updateSmartUpdate, deleteSmartUpdate } from "../controllers/smartUpdate.controller.js";

const router = express.Router();

// REQUIREMENT: Section C — protect personal SmartUpdate records with the login token.
router.use(protect);
router.get("/", getSmartUpdates);
router.get("/:id", getSmartUpdate);
router.post("/", createSmartUpdate);
router.put("/:id", updateSmartUpdate);
router.delete("/:id", deleteSmartUpdate);

export default router;
