import express from "express";
import { protect } from "../middleware/auth.js";
import {
  getEvents, createEvent, updateEvent, deleteEvent
} from "../controllers/event.controller.js";

const router = express.Router();

// Keep event browsing and the original public add form available.
// If a visitor is logged in, the optional token is checked to save the owner relationship.
router.get("/", getEvents);
router.post("/", (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return createEvent(req, res, next);
  protect(req, res, () => createEvent(req, res, next));
});

// Editing and deleting events require a valid login.
router.put("/:id", protect, updateEvent);
router.delete("/:id", protect, deleteEvent);

export default router;
