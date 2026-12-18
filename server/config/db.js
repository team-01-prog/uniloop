import mongoose from "mongoose";

export default async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is missing.");
  }

  try {
    if (mongoose.connection.readyState === 1) {
      return;
    }

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000
    });

    console.log("200: MongoDB Atlas connected.");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    throw error;
  }
}
