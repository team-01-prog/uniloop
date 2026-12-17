import express from "express";
import { protect } from "../middleware/auth.js";
import { getGPARecords, getGPARecord, createGPARecord, updateGPARecord, deleteGPARecord } from "../controllers/gpaRecord.controller.js";

const router = express.Router();

// REQUIREMENT: Section C — protect personal GPARecord records with the login token.
router.use(protect);
router.get("/", getGPARecords);
router.get("/:id", getGPARecord);
router.post("/", createGPARecord);
router.put("/:id", updateGPARecord);
router.delete("/:id", deleteGPARecord);

export default router;
