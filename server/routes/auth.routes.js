import express from "express";
import { register, login } from "../controllers/auth.controller.js";

const router = express.Router();

// REQUIREMENT: Section C — Authentication REST endpoints.
router.post("/register", register);
router.post("/login", login);

export default router;
