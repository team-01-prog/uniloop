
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

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map(origin => origin.trim());

app.use(cors({
  origin: allowedOrigins
}));

app.use(logger);
app.use(express.json());

// Connect to MongoDB before processing API requests.
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    statusCode: 200,
    message: "200: UniCircle API is running."
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/smart-updates", smartUpdateRoutes);
app.use("/api/quick-tasks", quickTaskRoutes);
app.use("/api/gpa-records", gpaRecordRoutes);
app.use("/api/study-plans", studyPlanRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/cvs", cvRoutes);

app.use(notFound);
app.use(errorHandler);

// Export Express app for Vercel.
export default app;

// Start a normal server only during local development.
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`UniCircle API running on port ${PORT}.`);
  });
}

