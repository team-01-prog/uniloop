import mongoose from "mongoose";

// REQUIREMENT: Section D — Connect the project to MongoDB Atlas using MONGO_URI.
export default async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("Database connection failed (500): MONGO_URI is missing. Create server/.env from server/.env.example and add your Atlas connection URL.");
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000
    });
    console.log("200: MongoDB Atlas connected.");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    throw new Error(`Database connection failed (503): ${error.message}`);
  }
}
