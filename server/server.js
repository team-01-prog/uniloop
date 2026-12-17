import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import logger from "./middleware/logger.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.routes.js";
import noteRoutes from "./routes/note.routes.js";
import smartUpdateRoutes from "./routes/smartUpdate.routes.js";
import quickTaskRoutes from "./routes/quickTask.routes.js";
import gpaRecordRoutes from "./routes/gpaRecord.routes.js";
import studyPlanRoutes from "./routes/studyPlan.routes.js";
import eventRoutes from "./routes/event.routes.js";
import cvRoutes from "./routes/cv.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// REQUIREMENT: Section C — CORS accepts requests only from the configured React frontend.
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map(origin => origin.trim());

app.use(cors({
  origin: allowedOrigins
}));

// REQUIREMENT: Section C — Middleware order: logger, JSON parser, routes, 404, error handler.
app.use(logger);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ statusCode: 200, message: "200: UniCircle API is running." });
});

app.use("/api/auth", authRoutes);
// REQUIREMENT: Section C — separate REST routes for each project collection.
app.use("/api/notes", noteRoutes);
app.use("/api/smart-updates", smartUpdateRoutes);
// REQUIREMENT: Section C — QuickTask REST API.
app.use("/api/quick-tasks", quickTaskRoutes);
app.use("/api/gpa-records", gpaRecordRoutes);
app.use("/api/study-plans", studyPlanRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/cvs", cvRoutes);

app.use(notFound);
app.use(errorHandler);

// REQUIREMENT: Deployment — Render provides PORT through environment variables.
connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`UniCircle API running on port ${PORT}.`));
  })
  .catch(error => {
    console.error("Could not start the server:", error.message);
    process.exit(1);
  });
