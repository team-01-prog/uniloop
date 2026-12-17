import express from "express";
import { protect, adminOnly } from "../middleware/auth.js";
import { getNotes, getNote, createNote, updateNote, deleteNote } from "../controllers/note.controller.js";

const router = express.Router();

// REQUIREMENT: Section C — only a logged-in user can manage their own notes.
router.use(protect);
router.get("/", getNotes);
router.get("/admin/all", adminOnly, getNotes);
router.get("/:id", getNote);
router.post("/", createNote);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

export default router;
